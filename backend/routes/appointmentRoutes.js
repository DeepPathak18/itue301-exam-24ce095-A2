const express = require('express');
const {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  updateStatus,
} = require('../controllers/appointmentController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();

router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  asyncHandler(createAppointment)
);
router.get(
  '/my',
  authGuard,
  authorize('patient'),
  asyncHandler(getMyAppointments)
);
router.patch(
  '/:id/cancel',
  authGuard,
  asyncHandler(cancelAppointment)
);
router.patch(
  '/:id/status',
  authGuard,
  authorize('doctor'),
  asyncHandler(updateStatus)
);

module.exports = router;
