export default function MyAppointmentsPage() {
  return (
    <main className="container">
      <section className="page-header">
        <div>
          <h1>My appointments</h1>
          <p>Review and manage your upcoming care.</p>
        </div>
      </section>
      <div className="empty-state placeholder-card">
        Your appointments will appear here.
      </div>
    </main>
  )
}
