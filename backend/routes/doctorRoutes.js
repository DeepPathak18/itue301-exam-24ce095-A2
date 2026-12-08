const express = require('express');
const {
  getDoctors,
  toggleDoctorAvailability,
} = require('../controllers/doctorController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(getDoctors));
router.patch(
  '/:id',
  authGuard,
  authorize('doctor', 'admin'),
  asyncHandler(toggleDoctorAvailability)
);

module.exports = router;
