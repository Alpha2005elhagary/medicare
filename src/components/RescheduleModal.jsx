import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { fetchDoctorById } from '../services/api';
import { DAYS, DEFAULT_SLOTS, todayISO } from '../utils/format';
import { Spinner } from './Feedback';

const inputBase = 'w-full rounded-md border border-outline bg-surface px-md py-sm font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30';

function dayNameFor(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? '' : DAYS[date.getDay()];
}

export default function RescheduleModal({ appointment, onClose, onSave, saving }) {
  const minDate = todayISO();
  const [doctor, setDoctor] = useState(null);

  // The API only accepts the doctor's own slots, so load them for this doctor.
  useEffect(() => {
    let active = true;
    if (!appointment.doctorId) return undefined;
    fetchDoctorById(appointment.doctorId)
      .then((data) => {
        if (active && data?.slots?.length) setDoctor(data);
      })
      .catch(() => {
        // Fall back to the default slot list when the doctor cannot be loaded.
      });
    return () => {
      active = false;
    };
  }, [appointment.doctorId]);

  const timeOptions = Array.from(
    new Set([appointment.time, ...(doctor?.slots?.length ? doctor.slots : DEFAULT_SLOTS)].filter(Boolean))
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-scrim/50 backdrop-blur-sm p-xl"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-surface border border-outline rounded-lg p-xl shadow-lg flex flex-col gap-md" role="dialog" aria-modal="true" aria-labelledby="reschedule-title">
        <div className="flex items-start justify-between gap-md">
          <div>
            <h2 id="reschedule-title" className="font-headline text-headline-sm text-on-surface">Reschedule Appointment</h2>
            <p className="font-body text-body-md text-on-surface-variant">{appointment.doctorName} · {appointment.specialty}</p>
          </div>
          <button
            type="button"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-on-surface-variant hover:bg-surface-container transition-colors"
            onClick={onClose}
            disabled={saving}
            aria-label="Close dialog"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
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
          className="flex flex-col gap-md"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
            <div className="flex flex-col gap-xs">
              <label htmlFor="reschedule-date" className="font-body text-label-lg text-on-surface">
                New Date <span className="text-error">*</span>
              </label>
              <input
                id="reschedule-date"
                type="date"
                min={minDate}
                className={`${inputBase} ${errors.date ? 'border-error focus:ring-error/30' : ''}`}
                {...register('date', {
                  required: 'Please choose a date',
                  validate: (value) => {
                    if (value < minDate) return 'Please choose today or a future date';
                    if (
                      doctor?.workingDays?.length &&
                      !doctor.workingDays.includes(dayNameFor(value))
                    ) {
                      return `${appointment.doctorName} works on ${doctor.workingDays.join(', ')}`;
                    }
                    return true;
                  },
                })}
              />
              {errors.date && <p className="font-body text-body-sm text-error" role="alert">{errors.date.message}</p>}
              {doctor?.workingDays?.length > 0 && (
                <p className="font-body text-body-sm text-on-surface-variant">
                  Working days: {doctor.workingDays.join(', ')}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-xs">
              <label htmlFor="reschedule-time" className="font-body text-label-lg text-on-surface">
                New Time <span className="text-error">*</span>
              </label>
              <select
                id="reschedule-time"
                className={`${inputBase} ${errors.time ? 'border-error focus:ring-error/30' : ''}`}
                {...register('time', { required: 'Please choose a time slot' })}
              >
                <option value="">Select a time</option>
                {timeOptions.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
              {errors.time && <p className="font-body text-body-sm text-error" role="alert">{errors.time.message}</p>}
            </div>

            <div className="md:col-span-2 flex flex-col gap-xs">
              <label htmlFor="reschedule-note" className="font-body text-label-lg text-on-surface">
                Note <span className="font-body text-body-sm text-on-surface-variant">(optional)</span>
              </label>
              <textarea
                id="reschedule-note"
                rows="3"
                maxLength="300"
                className={`${inputBase} ${errors.note ? 'border-error focus:ring-error/30' : ''}`}
                placeholder="Any note for the doctor..."
                {...register('note', {
                  maxLength: { value: 300, message: 'Note must be 300 characters or less' },
                })}
              />
              {errors.note && <p className="font-body text-body-sm text-error" role="alert">{errors.note.message}</p>}
            </div>
          </div>

          <div className="flex justify-end gap-sm pt-md">
            <button type="button" className="px-md py-sm rounded-md border border-outline bg-surface text-on-surface font-body text-label-lg hover:bg-surface-container transition-colors" onClick={onClose} disabled={saving}>
              Close
            </button>
            <button type="submit" className="inline-flex items-center gap-sm px-md py-sm rounded-md bg-primary text-on-primary font-body text-label-lg hover:opacity-90 transition-opacity" disabled={saving}>
              {saving && <Spinner small />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
