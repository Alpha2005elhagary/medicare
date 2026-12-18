import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ErrorMessage, PageLoader, Spinner } from '../components/Feedback';
import { useToast } from '../components/ToastProvider';
import { createAppointment, fetchDoctors } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import { useAuthStore } from '../stores/useAuthStore';
import {
  DAYS,
  DEFAULT_SLOTS,
  formatDate,
  getApiErrorMessage,
  todayISO,
} from '../utils/format';

const inputBase =
  'w-full rounded-md border border-outline bg-surface px-md py-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary/30';

/** Returns the short week-day name (Sun..Sat) of a YYYY-MM-DD value. */
function dayNameFor(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? '' : DAYS[date.getDay()];
}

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
        patientName: values.patientName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        doctorId: doctor.id,
        date: values.date,
        time: values.time,
        note: values.note?.trim() || '',
        referredBy: referredByRef.current?.value.trim() || '',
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
      <div className="max-w-[1280px] mx-auto px-xl py-3xl">
        <PageLoader label="Loading booking form..." />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-[1280px] mx-auto px-xl py-3xl">
        <ErrorMessage title="Could not load the booking form" message={loadError} onRetry={loadDoctors} />
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-xl py-3xl">
      <Link to="/" className="inline-flex items-center gap-xs font-body text-label-lg text-primary hover:underline mb-xl">
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
        Back to doctors
      </Link>

      <div className="mb-xl">
        <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-teal-soft text-secondary font-body text-label-md mb-md">
          Book Appointment
        </span>
        <h1 className="font-headline text-headline-lg text-on-surface">Reserve your visit</h1>
        <p className="font-body text-body-md text-on-surface-variant mt-xs max-w-prose">
          Fill in your details and pick a convenient date and time. Fields marked * are required.
        </p>
        {currentUser && (
          <p className="font-body text-body-sm text-on-surface-variant mt-sm">
            Booking as <strong className="text-on-surface">{currentUser.name}</strong> ({currentUser.email})
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2xl items-start">
        <form className="lg:col-span-7 bg-surface border border-outline rounded-lg p-xl shadow-sm flex flex-col gap-lg" onSubmit={handleSubmit(onSubmit)} noValidate>
          {submitError && (
            <div className="form-error bg-error-container text-on-error-container rounded-md px-md py-sm font-body text-body-sm" role="alert">
              {submitError}
            </div>
          )}

          <h2 className="font-headline text-headline-sm text-on-surface">Patient Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
            <div className="md:col-span-2 flex flex-col gap-xs">
              <label htmlFor="patientName" className="font-body text-label-lg text-on-surface">
                Patient Name <span className="text-error">*</span>
              </label>
              <input
                id="patientName"
                type="text"
                autoComplete="name"
                className={`${inputBase} ${errors.patientName ? 'border-error focus:ring-error/30' : ''}`}
                placeholder="e.g. Alex Morgan"
                {...register('patientName', {
                  required: 'Patient name is required',
                  minLength: { value: 3, message: 'Name must be at least 3 characters' },
                })}
              />
              {errors.patientName && <p className="font-body text-body-sm text-error" role="alert">{errors.patientName.message}</p>}
            </div>

            <div className="flex flex-col gap-xs">
              <label htmlFor="email" className="font-body text-label-lg text-on-surface">
                Email <span className="text-error">*</span>
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className={`${inputBase} ${errors.email ? 'border-error focus:ring-error/30' : ''}`}
                placeholder="you@example.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
                })}
              />
              {errors.email && <p className="font-body text-body-sm text-error" role="alert">{errors.email.message}</p>}
            </div>

            <div className="flex flex-col gap-xs">
              <label htmlFor="phone" className="font-body text-label-lg text-on-surface">
                Phone <span className="text-error">*</span>
              </label>
              <input
                id="phone"
                type="tel"
                autoComplete="tel"
                className={`${inputBase} ${errors.phone ? 'border-error focus:ring-error/30' : ''}`}
                placeholder="+20 100 123 4567"
                {...register('phone', {
                  required: 'Phone number is required',
                  pattern: { value: /^[0-9+\-\s()]{7,18}$/, message: 'Enter a valid phone number (7–18 digits)' },
                })}
              />
              {errors.phone && <p className="font-body text-body-sm text-error" role="alert">{errors.phone.message}</p>}
            </div>
          </div>

          <h2 className="font-headline text-headline-sm text-on-surface pt-md">Appointment Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
            <div className="md:col-span-2 flex flex-col gap-xs">
              <label htmlFor="doctorId" className="font-body text-label-lg text-on-surface">
                Doctor <span className="text-error">*</span>
              </label>
              <select
                id="doctorId"
                className={`${inputBase} ${errors.doctorId ? 'border-error focus:ring-error/30' : ''}`}
                {...register('doctorId', { required: 'Please select a doctor' })}
              >
                <option value="">Select a doctor</option>
                {doctors.map((doctor) => (
                  <option key={doctor.id} value={String(doctor.id)}>
                    {doctor.name} — {doctor.specialty}
                  </option>
                ))}
              </select>
              {errors.doctorId && <p className="font-body text-body-sm text-error" role="alert">{errors.doctorId.message}</p>}
            </div>

            <div className="flex flex-col gap-xs">
              <label htmlFor="date" className="font-body text-label-lg text-on-surface">
                Preferred Date <span className="text-error">*</span>
              </label>
              <input
                id="date"
                type="date"
                min={minDate}
                className={`${inputBase} ${errors.date ? 'border-error focus:ring-error/30' : ''}`}
                {...register('date', {
                  required: 'Please choose a date',
                  validate: (value) => {
                    if (value < minDate) return 'Please choose today or a future date';
                    if (
                      selectedDoctor?.workingDays?.length &&
                      !selectedDoctor.workingDays.includes(dayNameFor(value))
                    ) {
                      return `${selectedDoctor.name} works on ${selectedDoctor.workingDays.join(', ')}`;
                    }
                    return true;
                  },
                })}
              />
              {errors.date && <p className="font-body text-body-sm text-error" role="alert">{errors.date.message}</p>}
              {selectedDoctor?.workingDays?.length > 0 && (
                <p className="font-body text-body-sm text-on-surface-variant">
                  Working days: {selectedDoctor.workingDays.join(', ')}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-xs">
              <label htmlFor="time" className="font-body text-label-lg text-on-surface">
                Time Slot <span className="text-error">*</span>
              </label>
              <select
                id="time"
                className={`${inputBase} ${errors.time ? 'border-error focus:ring-error/30' : ''}`}
                {...register('time', { required: 'Please choose a time slot' })}
              >
                <option value="">Select a time</option>
                {timeOptions.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
              {errors.time && <p className="font-body text-body-sm text-error" role="alert">{errors.time.message}</p>}
              {selectedDoctor && <p className="font-body text-body-sm text-on-surface-variant">Slots shown are for {selectedDoctor.name}.</p>}
            </div>

            <div className="md:col-span-2 flex flex-col gap-xs">
              <label htmlFor="note" className="font-body text-label-lg text-on-surface">
                Note <span className="font-body text-body-sm text-on-surface-variant">(optional)</span>
              </label>
              <textarea
                id="note"
                rows="3"
                maxLength="300"
                className={`${inputBase} ${errors.note ? 'border-error focus:ring-error/30' : ''}`}
                placeholder="Tell the doctor briefly about your symptoms or visit reason..."
                {...register('note', {
                  maxLength: { value: 300, message: 'Note must be 300 characters or less' },
                })}
              />
              {errors.note && <p className="font-body text-body-sm text-error" role="alert">{errors.note.message}</p>}
            </div>

            <div className="md:col-span-2 flex flex-col gap-xs">
              <label htmlFor="referredBy" className="font-body text-label-lg text-on-surface">
                Referred by <span className="font-body text-body-sm text-on-surface-variant">(optional)</span>
              </label>
              <input
                id="referredBy"
                name="referredBy"
                type="text"
                ref={referredByRef}
                defaultValue=""
                className={inputBase}
                placeholder="Name of a friend or another doctor"
              />
              <p className="font-body text-body-sm text-on-surface-variant">
                Uncontrolled input (useRef) — included in the saved appointment.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-md pt-md">
            <button type="submit" className="inline-flex items-center gap-sm px-lg py-md rounded-md bg-primary text-on-primary font-body text-label-lg hover:opacity-90 transition-opacity disabled:opacity-60" disabled={isSubmitting}>
              {isSubmitting && <Spinner small />}
              {isSubmitting ? 'Booking...' : 'Confirm Appointment'}
            </button>
            <Link to="/" className="px-lg py-md rounded-md border border-outline bg-surface text-on-surface font-body text-label-lg hover:bg-surface-container transition-colors">
              Cancel
            </Link>
          </div>
        </form>

        <aside className="lg:col-span-5">
          {selectedDoctor ? (
            <div className="bg-surface border border-outline rounded-lg p-xl shadow-sm flex flex-col gap-md">
              <div className="flex items-center gap-lg">
                <img src={selectedDoctor.avatar} alt="" className="w-14 h-14 rounded-full object-cover border border-outline" width="56" height="56" />
                <div>
                  <h3 className="font-headline text-headline-sm text-on-surface">{selectedDoctor.name}</h3>
                  <p className="font-body text-body-md text-secondary font-medium">{selectedDoctor.specialty}</p>
                </div>
              </div>
              <p className="font-body text-body-md text-on-surface-variant">★ {selectedDoctor.rating} · {selectedDoctor.experience} yrs experience</p>
              <p className="font-body text-body-md text-on-surface-variant">{selectedDoctor.description}</p>
              <div className="flex items-center justify-between pt-md border-t border-outline">
                <span className="font-body text-body-sm text-on-surface-variant">Working days</span>
                <strong className="font-body text-body-md text-on-surface">{selectedDoctor.workingDays?.join(', ')}</strong>
              </div>
              <div>
                <h4 className="font-headline text-title-md text-on-surface mb-sm">Available slots</h4>
                <div className="flex flex-wrap gap-sm">
                  {selectedDoctor.slots?.map((slot) => (
                    <span key={slot} className="px-md py-xs rounded-full bg-primary-soft text-primary font-body text-label-md">
                      {slot}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-surface border border-outline rounded-lg p-xl shadow-sm">
              <h3 className="font-headline text-headline-sm text-on-surface mb-md">Booking tips</h3>
              <ul className="flex flex-col gap-sm font-body text-body-md text-on-surface-variant list-disc pl-lg">
                <li>Choose a doctor to see their available slots.</li>
                <li>You can reschedule or cancel later from My Appointments.</li>
                <li>Your data is saved to the MediCare API under your account.</li>
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default Component;
