const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const {
  STATUS_FLOW,
  calculateFee,
} = require('../utils/constants');
const appointmentEvents = require('../events/appointmentEvents');

async function createAppointment(req, res) {
  const { doctorId, date, timeSlot, visitType } = req.body;
  const doctor = await Doctor.findById(doctorId);

  if (!doctor || !doctor.isAvailable) {
    return res.status(400).json({
      success: false,
      message: 'Doctor not found or not available',
    });
  }

  const dateUTC = new Date(`${date}T00:00:00.000Z`);
  const existingAppointment = await Appointment.findOne({
    doctorId,
    date: dateUTC,
    timeSlot,
    status: { $ne: 'cancelled' },
  });

  if (existingAppointment) {
    return res.status(409).json({
      success: false,
      message: 'This time slot is already booked for the selected doctor',
    });
  }

  const appointmentNo = `MS${Date.now()}${String(
    Math.floor(Math.random() * 1000)
  ).padStart(3, '0')}`;
  const appointment = await Appointment.create({
    appointmentNo,
    patientId: req.user.id,
    doctorId,
    date: dateUTC,
    timeSlot,
    visitType,
    fee: calculateFee(doctor.consultationFee, visitType),
  });

  appointmentEvents.emit('appointment-booked', {
    appointmentNo,
    doctorName: doctor.name,
    date,
    timeSlot,
  });

  return res.status(201).json({
    success: true,
    data: appointment,
  });
}

async function getMyAppointments(req, res) {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1, timeSlot: 1 })
    .populate('doctorId', 'name specialization');

  return res.status(200).json({
    success: true,
    count: appointments.length,
    data: appointments,
  });
}

async function cancelAppointment(req, res) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment id',
    });
  }

  const appointment = await Appointment.findById(id);
  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found',
    });
  }

  if (appointment.patientId.toString() !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'You can only cancel your own appointment',
    });
  }

  if (appointment.status !== 'booked') {
    return res.status(400).json({
      success: false,
      message: 'Only booked appointments can be cancelled',
    });
  }

  appointment.status = 'cancelled';
  await appointment.save();
  await appointment.populate('doctorId', 'name specialization');

  return res.status(200).json({
    success: true,
    data: appointment,
  });
}

async function updateStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body || {};

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment id',
    });
  }

  const appointment = await Appointment.findById(id);
  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found',
    });
  }

  if (appointment.status === 'cancelled' || appointment.status === 'completed') {
    return res.status(400).json({
      success: false,
      message: `Invalid transition from ${appointment.status} to ${status} (forward, one step only)`,
    });
  }

  const currentIndex = STATUS_FLOW.indexOf(appointment.status);
  const expectedStatus = STATUS_FLOW[currentIndex + 1];
  if (status !== expectedStatus) {
    return res.status(400).json({
      success: false,
      message: `Invalid transition from ${appointment.status} to ${status} (forward, one step only)`,
    });
  }

  appointment.status = status;
  await appointment.save();

  return res.status(200).json({
    success: true,
    data: appointment,
  });
}

module.exports = {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  updateStatus,
};
