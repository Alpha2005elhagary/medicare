import { formatDate, initials } from '../utils/format';

export default function AppointmentCard({
  appointment,
  onReschedule,
  onCancel,
  busy = false,
}) {
  return (
    <article className="appointment-card">
      <div className="appointment-head">
        <div className="appt-doctor">
          <span className="mini-avatar" aria-hidden="true">
            {initials(appointment.doctorName)}
          </span>
          <div>
            <h3>{appointment.doctorName}</h3>
            <p className="muted">{appointment.specialty}</p>
          </div>
        </div>
        <span className={`status-badge status-${appointment.status || 'confirmed'}`}>
          {appointment.status || 'confirmed'}
        </span>
      </div>

      <div className="appointment-details">
        <div>
          <span className="detail-label">Patient</span>
          <strong>{appointment.patientName}</strong>
        </div>
        <div>
          <span className="detail-label">Date</span>
          <strong>{formatDate(appointment.date)}</strong>
        </div>
        <div>
          <span className="detail-label">Time</span>
          <strong>{appointment.time}</strong>
        </div>
        <div>
          <span className="detail-label">Contact</span>
          <strong>{appointment.phone}</strong>
        </div>
      </div>

      {appointment.note && (
        <p className="appointment-note">
          <span className="detail-label">Note:</span> {appointment.note}
        </p>
      )}

      <div className="appointment-actions">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => onReschedule(appointment)}
          disabled={busy}
        >
          Reschedule
        </button>
        <button
          type="button"
          className="btn btn-danger-ghost btn-sm"
          onClick={() => onCancel(appointment)}
          disabled={busy}
        >
          Cancel Appointment
        </button>
      </div>
    </article>
  );
}
