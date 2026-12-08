import { useState } from 'react'
import {
  CalendarDays,
  Check,
  Clock3,
  Hash,
  IndianRupee,
  Stethoscope,
  Video,
  X,
} from 'lucide-react'
import './AppointmentCard.css'

const STATUS_COLORS = {
  booked: '#2563EB',
  'checked-in': '#0D9488',
  'in-consultation': '#EA580C',
  completed: '#16A34A',
  cancelled: '#6B7280',
}

function formatDate(date) {
  const parsedDate = date instanceof Date ? date : new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return '—'
  }

  const day = String(parsedDate.getUTCDate()).padStart(2, '0')
  const month = String(parsedDate.getUTCMonth() + 1).padStart(2, '0')
  const year = parsedDate.getUTCFullYear()
  return `${day}/${month}/${year}`
}

function formatStatus(status) {
  return status
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
  isCancelling = false,
  cancelDisabled = false,
}) {
  const [confirming, setConfirming] = useState(false)
  const statusColor = STATUS_COLORS[status] || STATUS_COLORS.cancelled
  const isBooked = status === 'booked'

  function confirmCancellation() {
    setConfirming(false)
    onCancel(appointmentNo)
  }

  return (
    <article
      className="appointment-card"
      style={{ '--appointment-status-color': statusColor }}
      aria-label={`Appointment ${appointmentNo}`}
    >
      <header className="appointment-card-header">
        <div className="appointment-number">
          <span className="appointment-number-icon">
            <Hash size={16} aria-hidden="true" />
          </span>
          <span>
            <span className="appointment-number-label">Appointment</span>
            <strong>{appointmentNo}</strong>
          </span>
        </div>
        <span
          className="appointment-status"
          style={{
            color: statusColor,
            backgroundColor: `${statusColor}1A`,
          }}
        >
          <span className="appointment-status-dot" />
          {formatStatus(status)}
        </span>
      </header>

      <div className="appointment-details">
        <div className="appointment-detail doctor-detail">
          <Stethoscope size={18} aria-hidden="true" />
          <span>
            <span className="appointment-detail-label">Doctor</span>
            <strong>{doctorName || 'Doctor'}</strong>
          </span>
        </div>
        <div className="appointment-detail">
          <CalendarDays size={18} aria-hidden="true" />
          <span>
            <span className="appointment-detail-label">Date</span>
            <strong>{formatDate(date)}</strong>
          </span>
        </div>
        <div className="appointment-detail">
          <Clock3 size={18} aria-hidden="true" />
          <span>
            <span className="appointment-detail-label">Time</span>
            <strong>{timeSlot}</strong>
          </span>
        </div>
        <div className="appointment-detail">
          <span className="appointment-visit-icon">
            {visitType === 'video' ? (
              <Video size={18} aria-hidden="true" />
            ) : (
              <Stethoscope size={18} aria-hidden="true" />
            )}
          </span>
          <span>
            <span className="appointment-detail-label">Visit type</span>
            {visitType === 'video' ? (
              <span className="appointment-video-tag">
                <Video size={13} aria-hidden="true" />
                VIDEO
              </span>
            ) : (
              <strong>In person</strong>
            )}
          </span>
        </div>
        <div className="appointment-detail appointment-fee">
          <IndianRupee size={18} aria-hidden="true" />
          <span>
            <span className="appointment-detail-label">Consultation fee</span>
            <strong>
              {fee === null || fee === undefined
                ? '—'
                : `₹${Number(fee).toLocaleString('en-IN')}`}
            </strong>
          </span>
        </div>
      </div>

      {isBooked && (
        <footer className="appointment-card-footer">
          {confirming ? (
            <div className="appointment-confirmation" role="group" aria-label="Confirm cancellation">
              <span>Cancel this appointment?</span>
              <button
                className="appointment-confirm-keep"
                type="button"
                onClick={() => setConfirming(false)}
                disabled={isCancelling}
              >
                Keep it
              </button>
              <button
                className="appointment-confirm-cancel"
                type="button"
                onClick={confirmCancellation}
                disabled={isCancelling}
              >
                <Check size={15} aria-hidden="true" />
                Confirm
              </button>
            </div>
          ) : (
            <button
              className="appointment-cancel-button"
              type="button"
              onClick={() => setConfirming(true)}
              disabled={isCancelling || cancelDisabled}
            >
              {isCancelling ? (
                <>
                  <span className="appointment-cancel-spinner" aria-hidden="true" />
                  Cancelling...
                </>
              ) : (
                <>
                  <X size={15} aria-hidden="true" />
                  Cancel
                </>
              )}
            </button>
          )}
        </footer>
      )}
    </article>
  )
}
