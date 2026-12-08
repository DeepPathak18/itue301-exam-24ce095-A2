const EventEmitter = require('events');

class AppointmentEvents extends EventEmitter {}

const appointmentEvents = new AppointmentEvents();
appointmentEvents.on('error', (error) => {
  console.error('[EVENT] Appointment event error:', error);
});

module.exports = appointmentEvents;
