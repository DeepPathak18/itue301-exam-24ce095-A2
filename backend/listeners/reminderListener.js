const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload;
    console.log(
      `[REMINDER] start ${new Date().toISOString()} for ${appointmentNo}`
    );

    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(
      `[REMINDER] done ${new Date().toISOString()} – SMS sent: ${appointmentNo} with Dr. ${doctorName} on ${date} at ${timeSlot}`
    );
  } catch (error) {
    console.error('[REMINDER] failed', error.message);
  }
});
