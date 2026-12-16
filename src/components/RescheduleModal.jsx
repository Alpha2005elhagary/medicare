import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { DEFAULT_SLOTS, todayISO } from '../utils/format';
import { Spinner } from './Feedback';

export default function RescheduleModal({ appointment, onClose, onSave, saving }) {
  const minDate = todayISO();
  const timeOptions = Array.from(
    new Set([appointment.time, ...DEFAULT_SLOTS].filter(Boolean))
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      date: appointment.date || '',
      time: appointment.time || '',
      note: appointment.note || '',
    },
  });

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, saving]);

  return (
    <div
      className="modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reschedule-title"
      >
        <div className="modal-head">
          <div>
            <h2 id="reschedule-title">Reschedule Appointment</h2>
            <p className="muted">
              {appointment.doctorName} · {appointment.specialty}
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={saving}
            aria-label="Close dialog"
          >
            ×
          </button>
        </div>

        <form
          onSubmit={handleSubmit((values) =>
            onSave({
              date: values.date,
              time: values.time,
              note: values.note?.trim() || '',
            })
          )}
          noValidate
        >
          <div className="modal-body form-grid">
            <div className="form-group">
              <label htmlFor="reschedule-date">
                New Date <span className="required">*</span>
              </label>
              <input
                id="reschedule-date"
                type="date"
                min={minDate}
                className={`input ${errors.date ? 'input-error' : ''}`}
                {...register('date', {
                  required: 'Please choose a date',
                  validate: (value) =>
                    value >= minDate || 'Please choose today or a future date',
                })}
              />
              {errors.date && (
                <p className="error-text" role="alert">
                  {errors.date.message}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="reschedule-time">
                New Time <span className="required">*</span>
              </label>
              <select
                id="reschedule-time"
                className={`input ${errors.time ? 'input-error' : ''}`}
                {...register('time', { required: 'Please choose a time slot' })}
              >
                <option value="">Select a time</option>
                {timeOptions.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
              {errors.time && (
                <p className="error-text" role="alert">
                  {errors.time.message}
                </p>
              )}
            </div>

            <div className="form-group full">
              <label htmlFor="reschedule-note">
                Note <span className="optional">(optional)</span>
              </label>
              <textarea
                id="reschedule-note"
                rows="3"
                maxLength="300"
                className={`input ${errors.note ? 'input-error' : ''}`}
                placeholder="Any note for the doctor..."
                {...register('note', {
                  maxLength: { value: 300, message: 'Note must be 300 characters or less' },
                })}
              />
              {errors.note && (
                <p className="error-text" role="alert">
                  {errors.note.message}
                </p>
              )}
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
              Close
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? (
                <>
                  <Spinner small /> Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
