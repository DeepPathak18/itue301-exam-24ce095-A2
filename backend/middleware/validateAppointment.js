const mongoose = require('mongoose');
const { ALLOWED_SLOTS, VISIT_TYPES } = require('../utils/constants');

function getLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body || {};
  const errors = [];

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    errors.push('doctorId must be a valid ObjectId');
  }

  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    errors.push('date must use YYYY-MM-DD format');
  } else {
    const parsedDate = new Date(`${date}T00:00:00.000Z`);
    const isRealDate =
      !Number.isNaN(parsedDate.getTime()) &&
      parsedDate.toISOString().slice(0, 10) === date;

    if (!isRealDate) {
      errors.push('date must be a real calendar date');
    } else if (date < getLocalDateString(new Date())) {
      errors.push('date cannot be in the past');
    }
  }

  if (!ALLOWED_SLOTS.includes(timeSlot)) {
    errors.push('timeSlot is not allowed');
  }

  if (visitType !== undefined && !VISIT_TYPES.includes(visitType)) {
    errors.push('visitType must be in-person or video');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      errors,
    });
  }

  return next();
}

module.exports = validateAppointment;
