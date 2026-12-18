import { Link } from 'react-router-dom';
import { useAppStore } from '../stores/useAppStore';

export default function DoctorCard({ doctor }) {
  const favorites = useAppStore((state) => state.favorites);
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);
  const isFavorite = favorites.includes(doctor.id);

  return (
    <article className="doctor-card h-full bg-surface border border-outline rounded-lg p-xl shadow-sm hover:border-outline-strong transition-colors duration-150 flex flex-col justify-between gap-lg">
      <div className="flex flex-col gap-lg">
        <header className="flex items-start justify-between gap-md">
          <div className="flex items-center gap-lg">
            <img
              src={doctor.avatar}
              alt={`${doctor.name} avatar`}
              className="w-16 h-16 rounded-full object-cover border border-outline"
              width="64"
              height="64"
              loading="lazy"
            />
            <div>
              <div className="flex items-center gap-xs">
                <h3 className="font-headline text-headline-sm text-on-surface">{doctor.name}</h3>
                <span className="material-symbols-outlined text-[18px] text-teal" title="Board Certified" aria-label="Verified">verified</span>
              </div>
              <p className="font-body text-body-md text-secondary font-medium">
                {doctor.specialty} · {doctor.experience} yrs exp.
              </p>
              <div className="flex items-center gap-xs mt-xs">
                <span className="material-symbols-outlined text-[16px] text-warning" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">star</span>
                <span className="font-body text-label-md text-on-surface tabular-nums">{doctor.rating}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleFavorite(doctor.id)}
            aria-pressed={isFavorite}
            aria-label={isFavorite ? `Remove ${doctor.name} from favorites` : `Add ${doctor.name} to favorites`}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-colors ${
              isFavorite ? 'bg-primary-soft text-primary border-primary' : 'bg-surface text-on-surface-variant border-outline hover:bg-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: isFavorite ? "'FILL' 1" : undefined }} aria-hidden="true">
              favorite
            </span>
          </button>
        </header>
        <p className="font-body text-body-md text-on-surface-variant">{doctor.description}</p>
      </div>
      <footer className="pt-md border-t border-outline flex flex-wrap items-center justify-end gap-md">
        <div className="flex items-center gap-sm">
          <Link to={`/doctors/${doctor.id}`} className="px-lg py-sm rounded-md border border-outline bg-surface text-on-surface font-body text-label-lg hover:bg-surface-container transition-colors">
            View Profile
          </Link>
          <Link to={`/appointments/new?doctorId=${doctor.id}`} className="px-lg py-sm rounded-md bg-primary text-on-primary font-body text-label-lg hover:opacity-90 transition-opacity">
            Book
          </Link>
        </div>
      </footer>
    </article>
  );
}
