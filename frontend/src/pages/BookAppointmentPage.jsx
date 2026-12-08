import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  HeartPulse,
  IndianRupee,
  ShieldCheck,
  Stethoscope,
  Video,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import client from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import './BookAppointmentPage.css'

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
]

function getTodayDate() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatSelectedDate(date) {
  if (!date) {
    return 'Select a date'
  }

  const [year, month, day] = date.split('-')
  return `${day}/${month}/${year}`
}

function formatFee(fee) {
  return `₹${Number(fee).toLocaleString('en-IN')}`
}

export default function BookAppointmentPage() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [doctors, setDoctors] = useState([])
  const [loadingDoctors, setLoadingDoctors] = useState(true)
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState('')
  const [visitType, setVisitType] = useState('in-person')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [appointmentNo, setAppointmentNo] = useState('')

  const selectedDoctor = doctors.find((doctor) => doctor._id === doctorId)
  // Keep the payable fee derived from the current doctor and visit type, so it cannot drift out of sync.
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0

  useEffect(() => {
    let active = true

    async function fetchDoctors() {
      try {
        const response = await client.get('/doctors')

        if (!Array.isArray(response.data.data)) {
          throw new Error('Doctors response did not contain a list')
        }

        if (active) {
          setDoctors(response.data.data)
        }
      } catch {
        if (active) {
          setError('Unable to load doctors. Please try again.')
        }
      } finally {
        if (active) {
          setLoadingDoctors(false)
        }
      }
    }

    fetchDoctors()

    return () => {
      active = false
    }
  }, [])

  function selectDoctor(id) {
    setDoctorId(id)
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const response = await client.post('/appointments', {
        doctorId,
        date,
        timeSlot,
        visitType,
      })
      setAppointmentNo(response.data.data.appointmentNo)
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }

      setError(
        requestError.response?.data?.message ||
          'Unable to book your appointment. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const canSubmit = Boolean(doctorId && date && timeSlot && !submitting)

  return (
    <main className="container booking-page">
      <section className="page-header booking-page-header">
        <div>
          <span className="booking-eyebrow">
            <HeartPulse size={15} aria-hidden="true" />
            YOUR NEXT STEP TO BETTER HEALTH
          </span>
          <h1>Book an appointment</h1>
          <p>Choose your doctor, pick a time, and we’ll take care of the rest.</p>
        </div>
        <Link className="booking-back-link" to="/my-appointments">
          My appointments <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </section>

      {appointmentNo ? (
        <section className="booking-success" role="status">
          <span className="booking-success-icon">
            <CheckCircle2 size={30} aria-hidden="true" />
          </span>
          <span className="booking-success-eyebrow">BOOKING CONFIRMED</span>
          <h2>You’re all booked!</h2>
          <p>Your appointment has been scheduled. We look forward to seeing you.</p>
          <div className="booking-success-number">
            <span>Appointment number</span>
            <strong>{appointmentNo}</strong>
          </div>
          <Link className="btn btn-primary" to="/my-appointments">
            View my appointments <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </section>
      ) : (
        <form className="booking-layout" onSubmit={handleSubmit}>
          <div className="booking-form-column">
            {error && (
              <div className="alert-error booking-error" role="alert">
                {error}
              </div>
            )}

            <section className="booking-section">
              <div className="booking-section-heading">
                <span className="booking-step">01</span>
                <span>
                  <h2>Choose your doctor</h2>
                  <p>Select the care that feels right for you.</p>
                </span>
              </div>

              {loadingDoctors ? (
                <div className="booking-doctors-loading" role="status">
                  <span className="spinner" aria-hidden="true" />
                  <span>Finding available doctors...</span>
                </div>
              ) : doctors.length === 0 ? (
                <div className="booking-no-doctors">
                  No doctors are available right now. Please try again later.
                </div>
              ) : (
                <div className="doctor-options">
                  {doctors.map((doctor) => (
                    <button
                      className={`doctor-option${doctorId === doctor._id ? ' is-selected' : ''}${
                        doctor.isAvailable ? '' : ' is-unavailable'
                      }`}
                      type="button"
                      key={doctor._id}
                      disabled={!doctor.isAvailable}
                      aria-pressed={doctorId === doctor._id}
                      onClick={() => selectDoctor(doctor._id)}
                    >
                      <span className="doctor-avatar">
                        <Stethoscope size={21} aria-hidden="true" />
                      </span>
                      <span className="doctor-option-main">
                        <strong>{doctor.name}</strong>
                        <span className="doctor-specialization">{doctor.specialization}</span>
                        <span className="doctor-fee">
                          <IndianRupee size={14} aria-hidden="true" />
                          {Number(doctor.consultationFee).toLocaleString('en-IN')}
                          <span>/ visit</span>
                        </span>
                      </span>
                      <span
                        className={`doctor-availability${
                          doctor.isAvailable ? ' is-available' : ' is-not-available'
                        }`}
                      >
                        <span />
                        {doctor.isAvailable ? 'Available' : 'Unavailable'}
                      </span>
                      {doctorId === doctor._id && (
                        <span className="doctor-selected-check" aria-hidden="true">
                          <CheckCircle2 size={18} />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="booking-section booking-date-section">
              <div className="booking-section-heading">
                <span className="booking-step">02</span>
                <span>
                  <h2>Pick a date &amp; time</h2>
                  <p>Choose a day and one of the available appointment slots.</p>
                </span>
              </div>

              <label className="booking-date-field">
                <span>
                  <CalendarDays size={17} aria-hidden="true" />
                  Appointment date
                </span>
                <input
                  className="input"
                  type="date"
                  min={getTodayDate()}
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  required
                />
              </label>

              <div className="booking-subsection-label">
                <Clock3 size={16} aria-hidden="true" />
                <span>Available time slots</span>
              </div>
              <div className="time-slot-grid" aria-label="Available time slots">
                {TIME_SLOTS.map((slot) => (
                  <button
                    className={`time-slot${timeSlot === slot ? ' is-selected' : ''}`}
                    type="button"
                    key={slot}
                    aria-pressed={timeSlot === slot}
                    onClick={() => setTimeSlot(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </section>

            <section className="booking-section booking-visit-section">
              <div className="booking-section-heading">
                <span className="booking-step">03</span>
                <span>
                  <h2>Choose visit type</h2>
                  <p>Pick the way you’d like to meet your doctor.</p>
                </span>
              </div>

              <div className="visit-type-toggle" role="group" aria-label="Visit type">
                <button
                  className={`visit-type-option${visitType === 'in-person' ? ' is-selected' : ''}`}
                  type="button"
                  aria-pressed={visitType === 'in-person'}
                  onClick={() => setVisitType('in-person')}
                >
                  <Building2 size={19} aria-hidden="true" />
                  <span>In-person</span>
                </button>
                <button
                  className={`visit-type-option${visitType === 'video' ? ' is-selected' : ''}`}
                  type="button"
                  aria-pressed={visitType === 'video'}
                  onClick={() => setVisitType('video')}
                >
                  <Video size={19} aria-hidden="true" />
                  <span>Video</span>
                  <span className="video-discount">20% off</span>
                </button>
              </div>
            </section>
          </div>

          <aside className="booking-summary" aria-label="Appointment summary">
            <div className="booking-summary-top">
              <span className="summary-shield">
                <ShieldCheck size={18} aria-hidden="true" />
              </span>
              <span>Secure booking</span>
            </div>
            <h2>Appointment summary</h2>
            <p className="booking-summary-intro">Your care plan at a glance.</p>

            <div className="booking-summary-details">
              <div>
                <span>Doctor</span>
                <strong>{selectedDoctor?.name || 'Choose a doctor'}</strong>
              </div>
              <div>
                <span>Date</span>
                <strong>{formatSelectedDate(date)}</strong>
              </div>
              <div>
                <span>Time</span>
                <strong>{timeSlot || 'Choose a time'}</strong>
              </div>
              <div>
                <span>Visit type</span>
                <strong>{visitType === 'video' ? 'Video consultation' : 'In-person'}</strong>
              </div>
            </div>

            <div className="booking-summary-fee">
              <span>Payable fee</span>
              <strong>{formatFee(payableFee)}</strong>
            </div>
            {visitType === 'video' && selectedDoctor && (
              <p className="booking-discount-note">20% video consultation discount applied</p>
            )}

            <button className="btn btn-primary booking-submit" type="submit" disabled={!canSubmit}>
              {submitting ? (
                <>
                  <span className="booking-submit-spinner" aria-hidden="true" />
                  Booking...
                </>
              ) : (
                <>
                  Confirm appointment
                  <ArrowRight size={17} aria-hidden="true" />
                </>
              )}
            </button>
            <p className="booking-summary-note">
              <ShieldCheck size={14} aria-hidden="true" />
              No payment needed right now
            </p>
          </aside>
        </form>
      )}
    </main>
  )
}
