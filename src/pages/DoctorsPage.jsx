import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import DoctorCard from '../components/DoctorCard';
import {
  DoctorCardSkeleton,
  EmptyState,
  ErrorMessage,
} from '../components/Feedback';
import { fetchDoctors } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { getApiErrorMessage } from '../utils/format';

export function Component() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [specialty, setSpecialty] = useState('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const favorites = useAppStore((state) => state.favorites);
  const debouncedSearch = useDebouncedValue(searchTerm, 200);

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchDoctors();
      setDoctors(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load the list of doctors.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  const specialties = useMemo(
    () => [...new Set(doctors.map((doctor) => doctor.specialty))].sort(),
    [doctors]
  );

  const filteredDoctors = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    return doctors.filter((doctor) => {
      const matchesName =
        !query || doctor.name.toLowerCase().includes(query);
      const matchesSpecialty =
        specialty === 'All' || doctor.specialty === specialty;
      const matchesFavorite =
        !favoritesOnly || favorites.includes(doctor.id);
      return matchesName && matchesSpecialty && matchesFavorite;
    });
  }, [doctors, debouncedSearch, specialty, favoritesOnly, favorites]);

  const hasFilters =
    searchTerm.trim() !== '' || specialty !== 'All' || favoritesOnly;

  const clearFilters = () => {
    setSearchTerm('');
    setSpecialty('All');
    setFavoritesOnly(false);
  };

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="hero-badge">Trusted care, one tap away</span>
            <h1>Find the right doctor and book your visit.</h1>
            <p>
              Browse specialists, check their working days, and reserve an
              appointment in under a minute.
            </p>
            <div className="hero-actions">
              <Link to="/appointments/new" className="btn btn-light">
                Book an Appointment
              </Link>
              <Link to="/appointments" className="btn btn-glass">
                View My Appointments
              </Link>
            </div>
          </div>
          <div className="hero-stats">
            <div className="stat">
              <span className="stat-value">{loading ? '—' : doctors.length}</span>
              <span className="stat-label">Doctors available</span>
            </div>
            <div className="stat">
              <span className="stat-value">{loading ? '—' : specialties.length}</span>
              <span className="stat-label">Specialties</span>
            </div>
            <div className="stat">
              <span className="stat-value">24/7</span>
              <span className="stat-label">Online booking</span>
            </div>
          </div>
        </div>
      </section>

      <section className="container page-section">
        <div className="section-head">
          <div>
            <h2>Our Doctors</h2>
            <p className="muted">
              Use search or pick a specialty to find the right specialist.
            </p>
          </div>
          {!loading && !error && (
            <span className="results-count">
              Showing {filteredDoctors.length} of {doctors.length} doctors
            </span>
          )}
        </div>

        <div className="filter-panel">
          <div className="search-box">
            <span className="search-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </span>
            <input
              id="doctor-search"
              type="search"
              className="input search-input"
              placeholder="Search doctors by name..."
              aria-label="Search doctors by name"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                className="input-clear"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          <div className="filter-controls">
            <label className="sr-only" htmlFor="specialty-filter">
              Filter by specialty
            </label>
            <select
              id="specialty-filter"
              className="input select-input"
              value={specialty}
              onChange={(event) => setSpecialty(event.target.value)}
            >
              <option value="All">All specialties</option>
              {specialties.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={favoritesOnly}
                onChange={(event) => setFavoritesOnly(event.target.checked)}
              />
              <span>♥ Favorites only</span>
            </label>

            {hasFilters && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="doctor-grid" aria-label="Loading doctors">
            {Array.from({ length: 6 }).map((_, index) => (
              <DoctorCardSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <ErrorMessage
            title="Could not load doctors"
            message={error}
            onRetry={loadDoctors}
          />
        ) : filteredDoctors.length === 0 ? (
          <EmptyState
            icon="🩺"
            title={
              doctors.length === 0
                ? 'No doctors available'
                : 'No doctors match your search'
            }
            message={
              doctors.length === 0
                ? 'The API returned an empty list. Please try again later.'
                : 'Try a different name or clear the filters to see all doctors.'
            }
            action={
              hasFilters ? (
                <button type="button" className="btn btn-outline" onClick={clearFilters}>
                  Clear filters
                </button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={loadDoctors}>
                  Reload
                </button>
              )
            }
          />
        ) : (
          <div className="doctor-grid">
            {filteredDoctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default Component;
