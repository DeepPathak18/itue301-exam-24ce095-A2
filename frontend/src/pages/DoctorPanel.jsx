import { useCallback, useEffect, useState } from 'react'
import {
  Activity,
  CalendarDays,
  Check,
  Clock3,
  RefreshCw,
  Stethoscope,
  UserRound,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import client from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import './DoctorPanel.css'

const STATUS_FLOW = ['booked', 'checked-in', 'in-consultation', 'completed']

function getTodayDate() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getRequestError(requestError, fallback) {
  return requestError.response?.data?.message || fallback
}

function formatStatus(status) {
  return status.replaceAll('-', ' ')
}

export default function DoctorPanel() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [doctors, setDoctors] = useState([])
  const [loadingDoctors, setLoadingDoctors] = useState(true)
  const [doctorError, setDoctorError] = useState('')
  const [updatingDoctorId, setUpdatingDoctorId] = useState('')
  const [cacheMessage, setCacheMessage] = useState('')
  const [date, setDate] = useState(getTodayDate)
  const [queue, setQueue] = useState([])
  const [loadingQueue, setLoadingQueue] = useState(true)
  const [queueError, setQueueError] = useState('')
  const [queueUnavailable, setQueueUnavailable] = useState(false)
  const [updatingAppointmentId, setUpdatingAppointmentId] = useState('')

  const handleUnauthorized = useCallback((requestError) => {
    if (requestError.response?.status !== 401) {
      return false
    }

    logout()
    navigate('/', { replace: true })
    return true
  }, [logout, navigate])

  useEffect(() => {
    let active = true

    async function loadDoctors() {
      try {
        const response = await client.get('/doctors')
        if (!Array.isArray(response.data.data)) {
          throw new Error('Doctors response did not contain a list')
        }
        if (active) {
          setDoctors(response.data.data)
        }
      } catch (requestError) {
        if (active) {
          if (!handleUnauthorized(requestError)) {
            setDoctorError(getRequestError(requestError, 'Unable to load doctors.'))
          }
        }
      } finally {
        if (active) {
          setLoadingDoctors(false)
        }
      }
    }

    loadDoctors()
    return () => {
      active = false
    }
  }, [handleUnauthorized])

  useEffect(() => {
    let active = true

    async function loadQueue() {
      setLoadingQueue(true)
      setQueue([])
      setQueueError('')
      setQueueUnavailable(false)

      try {
        const response = await client.get('/appointments/doctor-queue', {
          params: { date },
        })
        if (!Array.isArray(response.data.data)) {
          throw new Error('Doctor queue response did not contain a list')
        }
        if (active) {
          setQueue(response.data.data)
        }
      } catch (requestError) {
        if (!active) {
          return
        }
        if (handleUnauthorized(requestError)) {
          return
        }
        if (requestError.response?.status === 404) {
          setQueue([])
          setQueueUnavailable(true)
        } else {
          setQueueError(getRequestError(requestError, 'Unable to load today’s queue.'))
        }
      } finally {
        if (active) {
          setLoadingQueue(false)
        }
      }
    }

    loadQueue()
    return () => {
      active = false
    }
  }, [date, handleUnauthorized])

  async function handleAvailabilityToggle(doctor) {
    if (updatingDoctorId) {
      return
    }

    setUpdatingDoctorId(doctor._id)
    setDoctorError('')
    setCacheMessage('')

    try {
      const patchResponse = await client.patch(`/doctors/${doctor._id}`)
      const updatedDoctor = patchResponse.data.data
      setDoctors((previous) =>
        previous.map((item) => (item._id === updatedDoctor._id ? updatedDoctor : item)),
      )

      try {
        const refreshResponse = await client.get('/doctors')
        if (!Array.isArray(refreshResponse.data.data)) {
          throw new Error('Doctors response did not contain a list')
        }
        setDoctors(refreshResponse.data.data)
        const cacheState = refreshResponse.headers['x-cache']
        setCacheMessage(
          cacheState
            ? `Availability saved. The next GET /doctors returned X-Cache: ${cacheState}.`
            : 'Availability saved. The doctor list was refreshed.',
        )
      } catch (requestError) {
        if (handleUnauthorized(requestError)) {
          return
        }
        setDoctorError(
          `Availability saved, but the doctor list could not be refreshed: ${getRequestError(
            requestError,
            'Please reload to verify the cache.',
          )}`,
        )
      }
    } catch (requestError) {
      if (handleUnauthorized(requestError)) {
        return
      }
      setDoctorError(getRequestError(requestError, 'Unable to update doctor availability.'))
    } finally {
      setUpdatingDoctorId('')
    }
  }

  async function handleStatusUpdate(appointment) {
    const nextStatus = STATUS_FLOW[STATUS_FLOW.indexOf(appointment.status) + 1]
    if (!appointment._id || !nextStatus || updatingAppointmentId) {
      return
    }

    setUpdatingAppointmentId(appointment._id)
    setQueueError('')
    try {
      const response = await client.patch(`/appointments/${appointment._id}/status`, {
        status: nextStatus,
      })
      const updatedAppointment = response.data.data
      setQueue((previous) =>
        previous.map((item) =>
          item._id === updatedAppointment._id
            ? { ...item, status: updatedAppointment.status }
            : item,
        ),
      )
    } catch (requestError) {
      if (handleUnauthorized(requestError)) {
        return
      }
      setQueueError(getRequestError(requestError, 'Unable to update appointment status.'))
    } finally {
      setUpdatingAppointmentId('')
    }
  }

  return (
    <main className="container doctor-panel">
      <section className="doctor-panel-hero">
        <div>
          <span className="doctor-panel-eyebrow">
            <Activity size={15} aria-hidden="true" />
            CLINIC OPERATIONS
          </span>
          <h1>Doctor Panel</h1>
          <p>Keep availability current and move today’s appointments through each stage of care.</p>
        </div>
        <div className="doctor-panel-hero-icon" aria-hidden="true">
          <Stethoscope size={30} />
        </div>
      </section>

      <section className="doctor-panel-section" aria-labelledby="availability-heading">
        <div className="doctor-panel-section-heading">
          <div className="doctor-panel-section-icon">
            <Stethoscope size={19} aria-hidden="true" />
          </div>
          <div>
            <h2 id="availability-heading">Doctor availability</h2>
            <p>Changes invalidate the doctor cache. The follow-up request confirms the next cache result.</p>
          </div>
          <span className="doctor-panel-count">{doctors.length} doctors</span>
        </div>

        {doctorError && <div className="alert-error doctor-panel-alert" role="alert">{doctorError}</div>}
        {cacheMessage && (
          <div className="alert-success doctor-panel-alert" role="status">
            <Check size={16} aria-hidden="true" />
            {cacheMessage}
          </div>
        )}

        {loadingDoctors ? (
          <div className="doctor-panel-loading" role="status">
            <span className="spinner" aria-hidden="true" />
            Loading doctors…
          </div>
        ) : doctors.length ? (
          <div className="doctor-availability-grid">
            {doctors.map((doctor) => (
              <article className="doctor-availability-card" key={doctor._id}>
                <span className="doctor-card-avatar"><UserRound size={20} aria-hidden="true" /></span>
                <div className="doctor-card-details">
                  <strong>{doctor.name}</strong>
                  <span>{doctor.specialization}</span>
                  <span className={`doctor-availability-state${doctor.isAvailable ? ' is-on' : ''}`}>
                    <i aria-hidden="true" />
                    {doctor.isAvailable ? 'Available for bookings' : 'Not accepting bookings'}
                  </span>
                </div>
                <label className="doctor-switch-label">
                  <span>{doctor.isAvailable ? 'On' : 'Off'}</span>
                  <input
                    type="checkbox"
                    role="switch"
                    aria-label={`Set ${doctor.name} ${doctor.isAvailable ? 'unavailable' : 'available'}`}
                    checked={Boolean(doctor.isAvailable)}
                    disabled={updatingDoctorId === doctor._id || Boolean(updatingDoctorId)}
                    onChange={() => handleAvailabilityToggle(doctor)}
                  />
                </label>
              </article>
            ))}
          </div>
        ) : (
          !doctorError && <div className="doctor-panel-empty">No doctors are available to manage.</div>
        )}
      </section>

      <section className="doctor-panel-section" aria-labelledby="queue-heading">
        <div className="doctor-panel-section-heading doctor-queue-heading">
          <div className="doctor-panel-section-icon queue-icon">
            <CalendarDays size={19} aria-hidden="true" />
          </div>
          <div>
            <h2 id="queue-heading">Today’s queue / status updates</h2>
            <p>Review appointments and advance each visit one step at a time.</p>
          </div>
          <label className="doctor-date-picker">
            <CalendarDays size={16} aria-hidden="true" />
            <span className="visually-hidden">Queue date</span>
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              aria-label="Queue date"
            />
          </label>
        </div>

        {queueError && <div className="alert-error doctor-panel-alert" role="alert">{queueError}</div>}

        {loadingQueue ? (
          <div className="doctor-panel-loading" role="status">
            <span className="spinner" aria-hidden="true" />
            Loading the appointment queue…
          </div>
        ) : queueUnavailable ? (
          <div className="doctor-queue-placeholder">
            <span className="doctor-queue-placeholder-icon"><RefreshCw size={22} aria-hidden="true" /></span>
            <h3>Status updates coming here</h3>
            <p>The doctor queue endpoint is not available yet. Your appointment workflow is ready for it.</p>
          </div>
        ) : queue.length ? (
          <div className="doctor-queue-list">
            {queue.map((appointment) => {
              const nextStatus = STATUS_FLOW[STATUS_FLOW.indexOf(appointment.status) + 1]
              const patientName =
                appointment.patientId?.name || appointment.patientName || 'Patient'

              return (
                <article className="doctor-queue-row" key={appointment._id}>
                  <div className="doctor-queue-number">
                    <span>APPOINTMENT</span>
                    <strong>{appointment.appointmentNo}</strong>
                  </div>
                  <div className="doctor-queue-patient">
                    <span className="doctor-queue-avatar"><UserRound size={17} aria-hidden="true" /></span>
                    <span><small>PATIENT</small><strong>{patientName}</strong></span>
                  </div>
                  <div className="doctor-queue-slot">
                    <Clock3 size={16} aria-hidden="true" />
                    <span>{appointment.timeSlot}</span>
                  </div>
                  <span className={`doctor-status-pill status-${appointment.status}`}>
                    {formatStatus(appointment.status)}
                  </span>
                  {nextStatus ? (
                    <button
                      className="btn btn-primary doctor-status-button"
                      type="button"
                      disabled={Boolean(updatingAppointmentId)}
                      onClick={() => handleStatusUpdate(appointment)}
                    >
                      {updatingAppointmentId === appointment._id ? 'Updating…' : `Move to ${formatStatus(nextStatus)}`}
                    </button>
                  ) : (
                    <span className="doctor-status-complete"><Check size={15} aria-hidden="true" /> Complete</span>
                  )}
                </article>
              )
            })}
          </div>
        ) : (
          <div className="doctor-queue-empty">
            <CalendarDays size={24} aria-hidden="true" />
            <strong>No appointments for this date</strong>
            <span>Select another date to view its queue.</span>
          </div>
        )}
      </section>
    </main>
  )
}
