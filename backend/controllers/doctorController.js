const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const { cache, DOCTORS_KEY } = require('../utils/cache');

async function getDoctors(req, res) {
  const cachedResponse = cache.get(DOCTORS_KEY);

  if (cachedResponse !== undefined) {
    res.set('X-Cache', 'HIT');
    return res.status(200).json(cachedResponse);
  }

  const doctors = await Doctor.find().sort({ name: 1 }).lean();
  const response = {
    success: true,
    count: doctors.length,
    data: doctors,
  };

  cache.set(DOCTORS_KEY, response);
  res.set('X-Cache', 'MISS');
  return res.status(200).json(response);
}

async function toggleDoctorAvailability(req, res) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid doctor id',
    });
  }

  const doctor = await Doctor.findById(id);
  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: 'Doctor not found',
    });
  }

  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();

  cache.del(DOCTORS_KEY);
  console.log('[CACHE] doctors:all invalidated');

  return res.status(200).json({
    success: true,
    data: doctor,
  });
}

module.exports = { getDoctors, toggleDoctorAvailability };
