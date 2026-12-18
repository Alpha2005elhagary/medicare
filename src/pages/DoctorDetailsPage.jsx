import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  DoctorDetailsSkeleton,
  EmptyState,
  ErrorMessage,
} from '../components/Feedback';
import { fetchDoctorById } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import { getApiErrorMessage } from '../utils/format';

export function Component() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  const favorites = useAppStore((state) => state.favorites);
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);

  const loadDoctor = useCallback(async () => {
    setLoading(true);
    setError('');
    setNotFound(false);
    try {
      const data = await fetchDoctorById(id);
      if (!data || data.id === undefined) {
        setNotFound(true);
        setDoctor(null);
      } else {
        setDoctor(data);
      }
    } catch (err) {
      if (err?.response?.status === 404) {
        setNotFound(true);
        setDoctor(null);
      } else {
        setError(getApiErrorMessage(err, 'Could not load doctor details.'));
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDoctor();
  }, [loadDoctor]);

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-xl py-3xl">
        <Link to="/" className="inline-flex items-center gap-xs font-body text-label-lg text-primary hover:underline mb-xl">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
          Back to all doctors
        </Link>
        <DoctorDetailsSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-[1280px] mx-auto px-xl py-3xl">
        <ErrorMessage title="Could not load doctor details" message={error} onRetry={loadDoctor} />
      </div>
    );
  }

  if (notFound || !doctor) {
    return (
      <div className="max-w-[1280px] mx-auto px-xl py-3xl">
        <EmptyState
          icon="🩺"
          title="Doctor not found"
          message="We could not find a doctor with this ID. It may have been removed."
          action={
            <Link to="/" className="px-lg py-sm rounded-md bg-primary text-on-primary font-body text-label-lg hover:opacity-90 transition-opacity">
              Back to Doctors
            </Link>
          }
        />
      </div>
    );
  }

  const isFavorite = favorites.includes(doctor.id);

  return (
    <div className="max-w-[1280px] mx-auto px-xl py-3xl">
      <Link to="/" className="inline-flex items-center gap-xs font-body text-label-lg text-primary hover:underline mb-xl">
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
        Back to all doctors
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2xl items-start">
        <aside className="lg:col-span-4 bg-surface border border-outline rounded-lg p-xl shadow-sm flex flex-col items-center text-center gap-lg">
          <img
            src={doctor.avatar}
            alt={`${doctor.name} avatar`}
            className="w-32 h-32 rounded-full object-cover border border-outline"
            width="128"
            height="128"
          />
          <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-primary-soft text-primary font-body text-label-md">
            {doctor.specialty}
          </span>
          <h1 className="font-headline text-headline-md text-on-surface">{doctor.name}</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            ★ {doctor.rating} · {doctor.experience} years experience
          </p>

          <div className="w-full flex flex-col gap-sm pt-md">
            <Link
              to={`/appointments/new?doctorId=${doctor.id}`}
              className="w-full px-lg py-sm rounded-md bg-primary text-on-primary font-body text-label-lg text-center hover:opacity-90 transition-opacity"
            >
              Book Appointment
            </Link>
            <button
              type="button"
              className={`w-full px-lg py-sm rounded-md border font-body text-label-lg transition-colors ${
                isFavorite
                  ? 'bg-primary-soft text-primary border-primary'
                  : 'bg-surface text-on-surface border-outline hover:bg-surface-container'
              }`}
              onClick={() => toggleFavorite(doctor.id)}
              aria-pressed={isFavorite}
            >
              {isFavorite ? '♥ Saved to Favorites' : '♡ Add to Favorites'}
            </button>
          </div>
        </aside>

        <div className="lg:col-span-8 flex flex-col gap-xl">
          <section className="bg-surface border border-outline rounded-lg p-xl shadow-sm">
            <h2 className="font-headline text-headline-sm text-on-surface mb-md">About {doctor.name}</h2>
            <p className="font-body text-body-md text-on-surface-variant mb-lg">{doctor.description}</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-md">
              <div className="bg-surface-container-low rounded-md p-md">
                <span className="font-body text-body-sm text-on-surface-variant block">Specialty</span>
                <strong className="font-headline text-title-md text-on-surface">{doctor.specialty}</strong>
              </div>
              <div className="bg-surface-container-low rounded-md p-md">
                <span className="font-body text-body-sm text-on-surface-variant block">Experience</span>
                <strong className="font-headline text-title-md text-on-surface">{doctor.experience} years</strong>
              </div>
              <div className="bg-surface-container-low rounded-md p-md">
                <span className="font-body text-body-sm text-on-surface-variant block">Rating</span>
                <strong className="font-headline text-title-md text-on-surface">★ {doctor.rating} / 5</strong>
              </div>
            </div>
          </section>

          <section className="bg-surface border border-outline rounded-lg p-xl shadow-sm">
            <h2 className="font-headline text-headline-sm text-on-surface mb-md">Working Days</h2>
            <div className="flex flex-wrap gap-sm">
              {doctor.workingDays?.map((day) => (
                <span key={day} className="px-md py-sm rounded-full bg-primary-soft text-primary font-body text-label-lg">
                  {day}
                </span>
              ))}
            </div>
          </section>

          <section className="bg-surface border border-outline rounded-lg p-xl shadow-sm">
            <h2 className="font-headline text-headline-sm text-on-surface mb-md">Available Time Slots</h2>
            <p className="font-body text-body-md text-on-surface-variant mb-md">
              Pick a slot to start booking with the time already selected.
            </p>
            <div className="flex flex-wrap gap-sm">
              {(doctor.slots || []).map((slot) => (
                <Link
                  key={slot}
                  to={`/appointments/new?doctorId=${doctor.id}&time=${encodeURIComponent(slot)}`}
                  className="px-md py-sm rounded-md border border-outline bg-surface text-on-surface font-body text-label-lg hover:bg-surface-container transition-colors"
                >
                  {slot}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Component;
