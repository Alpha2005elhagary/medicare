import { Link } from 'react-router-dom';
import { useAppStore } from '../stores/useAppStore';

export default function DoctorCard({ doctor }) {
  const favorites = useAppStore((state) => state.favorites);
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);
  const isFavorite = favorites.includes(doctor.id);

  return (
    <article className="doctor-card">
      <div className="doctor-card-top">
        <img
          src={doctor.avatar}
          alt={`${doctor.name} avatar`}
          className="doctor-avatar"
          width="72"
          height="72"
          loading="lazy"
        />
        <button
          type="button"
          className={`fav-btn ${isFavorite ? 'active' : ''}`}
          onClick={() => toggleFavorite(doctor.id)}
          aria-pressed={isFavorite}
          aria-label={
            isFavorite
              ? `Remove ${doctor.name} from favorites`
              : `Add ${doctor.name} to favorites`
          }
          title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          {isFavorite ? '♥' : '♡'}
        </button>
      </div>

      <span className="chip chip-specialty">{doctor.specialty}</span>
      <h3>{doctor.name}</h3>
      <p className="doctor-meta">
        {doctor.experience} yrs experience <span aria-hidden="true">·</span> ★ {doctor.rating}
      </p>
      <p className="doctor-desc">{doctor.description}</p>

      <div className="days-row" aria-label="Working days">
        {doctor.workingDays?.map((day) => (
          <span key={day} className="day-chip">
            {day}
          </span>
        ))}
      </div>

      <div className="doctor-card-actions">
        <Link to={`/doctors/${doctor.id}`} className="btn btn-outline btn-sm">
          View Profile
        </Link>
        <Link
          to={`/appointments/new?doctorId=${doctor.id}`}
          className="btn btn-primary btn-sm"
        >
          Book
        </Link>
      </div>
    </article>
  );
}
