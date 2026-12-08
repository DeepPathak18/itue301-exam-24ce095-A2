import { useEffect, useState } from 'react'
import {
  Activity,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  CircleX,
  ListFilter,
  RefreshCw,
  Stethoscope,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import AppointmentCard from '../components/AppointmentCard.jsx'
import client from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import './MyAppointmentsPage.css'

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
]
const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video']

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [cancellingNo, setCancellingNo] = useState(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let active = true

    async function fetchAppointments() {
      try {
        const response = await client.get('/appointments/my', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (!Array.isArray(response.data.data)) {
          throw new Error('Appointments response did not contain a list')
        }

        if (active) {
          setAppointments(response.data.data)
        }
      } catch (requestError) {
        if (!active) {
          return
        }

        if (requestError.response?.status === 401) {
          logout()
          navigate('/', { replace: true })
          return
        }

        setError('Unable to load your appointments. Please try again.')
        setLoadFailed(true)
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchAppointments()

    return () => {
      active = false
    }
  }, [logout, navigate, retryCount, token])

  function retryAppointments() {
    setLoading(true)
    setError('')
    setLoadFailed(false)
    setRetryCount((count) => count + 1)
  }

  async function handleCancel(appointmentNo) {
    const appointment = appointments.find((item) => item.appointmentNo === appointmentNo)

    if (cancellingNo) {
      return
    }

    if (!appointment?._id) {
      setError('Unable to cancel your appointment. Please try again.')
      return
    }

    setCancellingNo(appointmentNo)
    setError('')

    try {
      const response = await client.patch(`/appointments/${appointment._id}/cancel`)
      const updated = response.data.data
      setAppointments((previous) =>
        previous.map((item) => (item._id === updated._id ? updated : item)),
      )
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }

      setError(
        requestError.response?.data?.message ||
          'Unable to cancel your appointment. Please try again.',
      )
    } finally {
      setCancellingNo(null)
    }
  }

  const filtered = appointments.filter(
    (appointment) =>
      (statusFilter === 'All' || appointment.status === statusFilter) &&
      (typeFilter === 'All' || appointment.visitType === typeFilter),
  )

  const summaries = [
    { label: 'Total', value: appointments.length, icon: CalendarDays, tone: 'teal' },
    {
      label: 'Upcoming',
      value: appointments.filter((appointment) => appointment.status === 'booked').length,
      icon: Activity,
      tone: 'blue',
    },
    {
      label: 'Completed',
      value: appointments.filter((appointment) => appointment.status === 'completed').length,
      icon: CheckCircle2,
      tone: 'green',
    },
    {
      label: 'Cancelled',
      value: appointments.filter((appointment) => appointment.status === 'cancelled').length,
      icon: CircleX,
      tone: 'grey',
    },
  ]

  return (
    <main className="container appointments-page">
      <section className="page-header appointments-page-header">
        <div>
          <span className="appointments-eyebrow">
            <Stethoscope size={15} aria-hidden="true" />
            YOUR CARE, ALL IN ONE PLACE
          </span>
          <h1>My appointments</h1>
          <p>Review your visits, keep track of what’s next, and manage your bookings.</p>
        </div>
        <Link className="btn btn-primary appointments-book-button" to="/book">
          <CalendarPlus size={17} aria-hidden="true" />
          Book appointment
        </Link>
      </section>

      {!loading && !loadFailed && (
        <section className="appointment-summaries" aria-label="Appointment summary">
          {summaries.map(({ label, value, icon: Icon, tone }) => (
            <div className={`appointment-summary summary-${tone}`} key={label}>
              <span className="summary-icon">
                <Icon size={18} aria-hidden="true" />
              </span>
              <span>
                <span className="summary-label">{label}</span>
                <strong>{value}</strong>
              </span>
            </div>
          ))}
        </section>
      )}

      {loading ? (
        <div className="appointments-loading" role="status">
          <span className="spinner" aria-hidden="true" />
          <span>Loading your appointments...</span>
        </div>
      ) : loadFailed ? (
        <section className="appointments-load-error" role="alert">
          <p>{error}</p>
          <button className="btn btn-primary" type="button" onClick={retryAppointments}>
            <RefreshCw size={16} aria-hidden="true" />
            Try again
          </button>
        </section>
      ) : (
        <>
          {error && (
            <div className="alert-error appointments-action-error" role="alert">
              {error}
            </div>
          )}

          {appointments.length > 0 && (
            <section className="appointments-toolbar" aria-label="Filter appointments">
              <div className="appointments-toolbar-heading">
                <ListFilter size={17} aria-hidden="true" />
                <strong>Appointment history</strong>
                <span>{filtered.length} shown</span>
              </div>
              <div className="appointment-filters">
                <label>
                  <span>Status</span>
                  <select
                    className="select"
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status === 'All'
                          ? 'All statuses'
                          : status.replaceAll('-', ' ').replace(/\b\w/g, (letter) =>
                              letter.toUpperCase(),
                            )}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Visit type</span>
                  <select
                    className="select"
                    value={typeFilter}
                    onChange={(event) => setTypeFilter(event.target.value)}
                  >
                    {VISIT_TYPE_OPTIONS.map((type) => (
                      <option key={type} value={type}>
                        {type === 'All'
                          ? 'All visit types'
                          : type === 'in-person'
                            ? 'In person'
                            : 'Video'}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </section>
          )}

          {appointments.length === 0 ? (
            <section className="appointments-empty-state">
              <span className="appointments-empty-icon">
                <CalendarDays size={26} aria-hidden="true" />
              </span>
              <h2>No appointments yet</h2>
              <p>Your upcoming visits will show up here once you book with a doctor.</p>
              <Link className="btn btn-primary" to="/book">
                <CalendarPlus size={17} aria-hidden="true" />
                Book your first appointment
              </Link>
            </section>
          ) : filtered.length === 0 ? (
            <section className="appointments-no-results">
              <p>No appointments match these filters.</p>
              <button
                className="btn btn-outline"
                type="button"
                onClick={() => {
                  setStatusFilter('All')
                  setTypeFilter('All')
                }}
              >
                Clear filters
              </button>
            </section>
          ) : (
            <section className="appointments-list" aria-label="Appointments">
              {filtered.map((appointment) => (
                <AppointmentCard
                  key={appointment._id}
                  appointmentNo={appointment.appointmentNo}
                  doctorName={appointment.doctorId?.name}
                  date={appointment.date}
                  timeSlot={appointment.timeSlot}
                  visitType={appointment.visitType}
                  status={appointment.status}
                  fee={appointment.fee}
                  onCancel={handleCancel}
                  isCancelling={cancellingNo === appointment.appointmentNo}
                  cancelDisabled={Boolean(cancellingNo)}
                />
              ))}
            </section>
          )}
        </>
      )}
    </main>
  )
}
