import { formatDate, initials } from '../utils/format';

export default function AppointmentCard({ appointment, onReschedule, onCancel, busy = false }) {
  return (
    <article className="appointment-card bg-surface border border-outline rounded-lg p-xl shadow-sm flex flex-col gap-md">
      <div className="flex items-start justify-between gap-md">
        <div className="flex items-center gap-md">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary-soft text-primary font-headline text-label-lg">
            {initials(appointment.doctorName)}
          </span>
          <div>
            <h3 className="font-headline text-headline-sm text-on-surface">{appointment.doctorName}</h3>
            <p className="font-body text-body-sm text-on-surface-variant">{appointment.specialty}</p>
          </div>
        </div>
        <span className={`inline-flex items-center px-md py-xs rounded-full font-body text-label-md ${
          (appointment.status || 'confirmed') === 'confirmed'
            ? 'bg-success-container text-on-success-container'
            : 'bg-warning-container text-on-warning-container'
        }`}>
          {appointment.status || 'confirmed'}
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-md">
        <div>
          <span className="font-body text-body-sm text-on-surface-variant block">Patient</span>
          <strong className="font-body text-body-md text-on-surface">{appointment.patientName}</strong>
        </div>
        <div>
          <span className="font-body text-body-sm text-on-surface-variant block">Date</span>
          <strong className="font-body text-body-md text-on-surface">{formatDate(appointment.date)}</strong>
        </div>
        <div>
          <span className="font-body text-body-sm text-on-surface-variant block">Time</span>
          <strong className="font-body text-body-md text-on-surface">{appointment.time}</strong>
        </div>
        <div>
          <span className="font-body text-body-sm text-on-surface-variant block">Contact</span>
          <strong className="font-body text-body-md text-on-surface">{appointment.phone}</strong>
        </div>
      </div>

      {appointment.note && (
        <p className="font-body text-body-sm text-on-surface-variant">
          <span className="font-medium text-on-surface">Note:</span> {appointment.note}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-sm pt-md border-t border-outline">
        <button
          type="button"
          className="px-md py-sm rounded-md border border-outline bg-surface text-on-surface font-body text-label-lg hover:bg-surface-container transition-colors disabled:opacity-50"
          onClick={() => onReschedule(appointment)}
          disabled={busy}
        >
          Reschedule
        </button>
        <button
          type="button"
          className="px-md py-sm rounded-md bg-error-container text-on-error-container font-body text-label-lg hover:opacity-90 transition-opacity disabled:opacity-50"
          onClick={() => onCancel(appointment)}
          disabled={busy}
        >
          Cancel Appointment
        </button>
      </div>
    </article>
  );
}
