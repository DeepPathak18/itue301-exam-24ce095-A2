const ALLOWED_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const VISIT_TYPES = ['in-person', 'video'];

const STATUSES = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const STATUS_FLOW = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
];

function calculateFee(consultationFee, visitType) {
  return visitType === 'video'
    ? Math.round(0.8 * consultationFee)
    : consultationFee;
}

module.exports = {
  ALLOWED_SLOTS,
  VISIT_TYPES,
  STATUSES,
  STATUS_FLOW,
  calculateFee,
};
