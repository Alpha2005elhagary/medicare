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
      <div className="container page-section">
        <Link to="/" className="back-link">
          ← Back to all doctors
        </Link>
        <DoctorDetailsSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container page-section">
        <ErrorMessage
          title="Could not load doctor details"
          message={error}
          onRetry={loadDoctor}
        />
      </div>
    );
  }

  if (notFound || !doctor) {
    return (
      <div className="container page-section">
        <EmptyState
          icon="🩺"
          title="Doctor not found"
          message="We could not find a doctor with this ID. It may have been removed."
          action={
            <Link to="/" className="btn btn-primary">
              Back to Doctors
            </Link>
          }
        />
      </div>
    );
  }

  const isFavorite = favorites.includes(doctor.id);

  return (
    <div className="container page-section">
      <Link to="/" className="back-link">
        ← Back to all doctors
      </Link>

      <div className="details-layout">
        <aside className="profile-card">
          <img
            src={doctor.avatar}
            alt={`${doctor.name} avatar`}
            className="details-avatar"
            width="132"
            height="132"
          />
          <span className="chip chip-specialty">{doctor.specialty}</span>
          <h1>{doctor.name}</h1>
          <p className="details-rating">
            ★ {doctor.rating} · {doctor.experience} years experience
          </p>

          <div className="details-actions">
            <Link
              to={`/appointments/new?doctorId=${doctor.id}`}
              className="btn btn-primary btn-block"
            >
              Book Appointment
            </Link>
            <button
              type="button"
              className={`btn btn-outline btn-block ${isFavorite ? 'is-favorite' : ''}`}
              onClick={() => toggleFavorite(doctor.id)}
              aria-pressed={isFavorite}
            >
              {isFavorite ? '♥ Saved to Favorites' : '♡ Add to Favorites'}
            </button>
          </div>
        </aside>

        <div className="details-main">
          <section className="info-card">
            <h2>About {doctor.name}</h2>
            <p className="details-desc">{doctor.description}</p>
            <div className="info-grid">
              <div className="info-item">
                <span className="detail-label">Specialty</span>
                <strong>{doctor.specialty}</strong>
              </div>
              <div className="info-item">
                <span className="detail-label">Experience</span>
                <strong>{doctor.experience} years</strong>
              </div>
              <div className="info-item">
                <span className="detail-label">Rating</span>
                <strong>★ {doctor.rating} / 5</strong>
              </div>
              <div className="info-item">
                <span className="detail-label">Consultation Fee</span>
                <strong>${doctor.fee}</strong>
              </div>
            </div>
          </section>

          <section className="info-card">
            <h2>Working Days</h2>
            <div className="days-row">
              {doctor.workingDays?.map((day) => (
                <span key={day} className="day-chip day-chip-lg">
                  {day}
                </span>
              ))}
            </div>
          </section>

          <section className="info-card">
            <h2>Available Time Slots</h2>
            <p className="muted">
              Pick a slot to start booking with the time already selected.
            </p>
            <div className="slot-grid">
              {(doctor.slots || []).map((slot) => (
                <Link
                  key={slot}
                  to={`/appointments/new?doctorId=${doctor.id}&time=${encodeURIComponent(slot)}`}
                  className="slot-chip"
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
