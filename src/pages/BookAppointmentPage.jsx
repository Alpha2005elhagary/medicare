import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ErrorMessage, PageLoader, Spinner } from '../components/Feedback';
import { useToast } from '../components/ToastProvider';
import { createAppointment, fetchDoctors } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import { useAuthStore } from '../stores/useAuthStore';
import {
  DEFAULT_SLOTS,
  formatDate,
  getApiErrorMessage,
  todayISO,
} from '../utils/format';

export function Component() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const profile = useAppStore((state) => state.profile);
  const currentUser = useAuthStore((state) => state.currentUser);

  const preselectedDoctorId = searchParams.get('doctorId') || '';
  const preselectedTime = searchParams.get('time') || '';

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const referredByRef = useRef(null);

  const {
    register,
    handleSubmit,
    watch,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      patientName: profile.fullName?.trim() || currentUser?.name || '',
      email: profile.email?.trim() || currentUser?.email || '',
      phone: profile.phone || '',
      doctorId: preselectedDoctorId,
      date: '',
      time: preselectedTime,
      note: '',
    },
  });

  const loadDoctors = useCallback(async () => {
    setLoadingDoctors(true);
    setLoadError('');
    try {
      const data = await fetchDoctors();
      setDoctors(Array.isArray(data) ? data : []);
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Could not load the list of doctors.'));
    } finally {
      setLoadingDoctors(false);
    }
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  const selectedDoctorId = watch('doctorId');
  const selectedDoctor = useMemo(
    () => doctors.find((doctor) => String(doctor.id) === String(selectedDoctorId)),
    [doctors, selectedDoctorId]
  );

  const timeOptions =
    selectedDoctor?.slots?.length ? selectedDoctor.slots : DEFAULT_SLOTS;

  const previousDoctorRef = useRef(selectedDoctorId);
  useEffect(() => {
    if (previousDoctorRef.current !== selectedDoctorId) {
      resetField('time', { defaultValue: '' });
      previousDoctorRef.current = selectedDoctorId;
    }
  }, [selectedDoctorId, resetField]);

  const minDate = todayISO();

  const onSubmit = async (values) => {
    setSubmitError('');
    const doctor = doctors.find(
      (item) => String(item.id) === String(values.doctorId)
    );
    if (!doctor) {
      setSubmitError('Please select a valid doctor.');
      return;
    }

    try {
      await createAppointment({
        userId: currentUser?.email || '',
        patientName: values.patientName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        doctorId: doctor.id,
        doctorName: doctor.name,
        specialty: doctor.specialty,
        date: values.date,
        time: values.time,
        note: values.note?.trim() || '',
        referredBy: referredByRef.current?.value.trim() || '',
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      });
      addToast(
        `Appointment booked with ${doctor.name} for ${formatDate(values.date)} at ${values.time}.`,
        'success'
      );
      navigate('/appointments');
    } catch (err) {
      setSubmitError(
        getApiErrorMessage(err, 'Could not book the appointment. Please try again.')
      );
    }
  };

  if (loadingDoctors) {
    return (
      <div className="container page-section">
        <PageLoader label="Loading booking form..." />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="container page-section">
        <ErrorMessage
          title="Could not load the booking form"
          message={loadError}
          onRetry={loadDoctors}
        />
      </div>
    );
  }

  return (
    <div className="container page-section">
      <Link to="/" className="back-link">
        ← Back to doctors
      </Link>

      <div className="page-heading">
        <span className="eyebrow">Book Appointment</span>
        <h1>Reserve your visit</h1>
        <p className="muted">
          Fill in your details and pick a convenient date and time. Fields marked
          * are required.
        </p>
        {currentUser && (
          <p className="hint">
            Booking as <strong>{currentUser.name}</strong> ({currentUser.email})
          </p>
        )}
      </div>

      <div className="booking-layout">
        <form
          className="form-card"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          {submitError && (
            <div className="form-error" role="alert">
              {submitError}
            </div>
          )}

          <h2>Patient Information</h2>
          <div className="form-grid">
            <div className="form-group full">
              <label htmlFor="patientName">
                Patient Name <span className="required">*</span>
              </label>
              <input
                id="patientName"
                type="text"
                autoComplete="name"
                className={`input ${errors.patientName ? 'input-error' : ''}`}
                placeholder="e.g. Alex Morgan"
                {...register('patientName', {
                  required: 'Patient name is required',
                  minLength: {
                    value: 3,
                    message: 'Name must be at least 3 characters',
                  },
                })}
              />
              {errors.patientName && (
                <p className="error-text" role="alert">
                  {errors.patientName.message}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="email">
                Email <span className="required">*</span>
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className={`input ${errors.email ? 'input-error' : ''}`}
                placeholder="you@example.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Enter a valid email address',
                  },
                })}
              />
              {errors.email && (
                <p className="error-text" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="phone">
                Phone <span className="required">*</span>
              </label>
              <input
                id="phone"
                type="tel"
                autoComplete="tel"
                className={`input ${errors.phone ? 'input-error' : ''}`}
                placeholder="+20 100 123 4567"
                {...register('phone', {
                  required: 'Phone number is required',
                  pattern: {
                    value: /^[0-9+\-\s()]{7,18}$/,
                    message: 'Enter a valid phone number (7–18 digits)',
                  },
                })}
              />
              {errors.phone && (
                <p className="error-text" role="alert">
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          <h2>Appointment Details</h2>
          <div className="form-grid">
            <div className="form-group full">
              <label htmlFor="doctorId">
                Doctor <span className="required">*</span>
              </label>
              <select
                id="doctorId"
                className={`input ${errors.doctorId ? 'input-error' : ''}`}
                {...register('doctorId', {
                  required: 'Please select a doctor',
                })}
              >
                <option value="">Select a doctor</option>
                {doctors.map((doctor) => (
                  <option key={doctor.id} value={String(doctor.id)}>
                    {doctor.name} — {doctor.specialty}
                  </option>
                ))}
              </select>
              {errors.doctorId && (
                <p className="error-text" role="alert">
                  {errors.doctorId.message}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="date">
                Preferred Date <span className="required">*</span>
              </label>
              <input
                id="date"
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
              <label htmlFor="time">
                Time Slot <span className="required">*</span>
              </label>
              <select
                id="time"
                className={`input ${errors.time ? 'input-error' : ''}`}
                {...register('time', {
                  required: 'Please choose a time slot',
                })}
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
              {selectedDoctor && (
                <p className="hint">
                  Slots shown are for {selectedDoctor.name}.
                </p>
              )}
            </div>

            <div className="form-group full">
              <label htmlFor="note">
                Note <span className="optional">(optional)</span>
              </label>
              <textarea
                id="note"
                rows="3"
                maxLength="300"
                className={`input ${errors.note ? 'input-error' : ''}`}
                placeholder="Tell the doctor briefly about your symptoms or visit reason..."
                {...register('note', {
                  maxLength: {
                    value: 300,
                    message: 'Note must be 300 characters or less',
                  },
                })}
              />
              {errors.note && (
                <p className="error-text" role="alert">
                  {errors.note.message}
                </p>
              )}
            </div>

            <div className="form-group full">
              <label htmlFor="referredBy">
                Referred by <span className="optional">(optional)</span>
              </label>
              <input
                id="referredBy"
                name="referredBy"
                type="text"
                ref={referredByRef}
                defaultValue=""
                className="input"
                placeholder="Name of a friend or another doctor"
              />
              <p className="hint">
                Uncontrolled input (useRef) — included in the saved appointment.
              </p>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary btn-lg" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Spinner small /> Booking...
                </>
              ) : (
                'Confirm Appointment'
              )}
            </button>
            <Link to="/" className="btn btn-ghost">
              Cancel
            </Link>
          </div>
        </form>

        <aside className="booking-side">
          {selectedDoctor ? (
            <div className="doctor-summary">
              <div className="summary-head">
                <img
                  src={selectedDoctor.avatar}
                  alt=""
                  className="summary-avatar"
                  width="56"
                  height="56"
                />
                <div>
                  <h3>{selectedDoctor.name}</h3>
                  <p className="muted">{selectedDoctor.specialty}</p>
                </div>
              </div>
              <p className="summary-meta">
                ★ {selectedDoctor.rating} · {selectedDoctor.experience} yrs experience
              </p>
              <p className="summary-desc">{selectedDoctor.description}</p>
              <div className="summary-row">
                <span>Consultation fee</span>
                <strong>${selectedDoctor.fee}</strong>
              </div>
              <div className="summary-row">
                <span>Working days</span>
                <strong>{selectedDoctor.workingDays?.join(', ')}</strong>
              </div>
              <h4>Available slots</h4>
              <div className="days-row">
                {selectedDoctor.slots?.map((slot) => (
                  <span key={slot} className="day-chip">
                    {slot}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="info-card">
              <h3>Booking tips</h3>
              <ul className="tips-list">
                <li>Choose a doctor to see their available slots.</li>
                <li>You can reschedule or cancel later from My Appointments.</li>
                <li>Your data is saved to the local json-server API.</li>
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default Component;
