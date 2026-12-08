export default function BookAppointmentPage() {
  return (
    <main className="container">
      <section className="page-header">
        <div>
          <h1>Book an appointment</h1>
          <p>Choose a doctor and a time that works for you.</p>
        </div>
      </section>
      <div className="card placeholder-card">
        <div className="empty-state">
          Appointment booking will be available here.
        </div>
      </div>
    </main>
  )
}
