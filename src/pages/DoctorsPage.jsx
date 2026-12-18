import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import DoctorCard from '../components/DoctorCard';
import Pagination from '../components/Pagination';
import {
  DoctorCardSkeleton,
  EmptyState,
  ErrorMessage,
} from '../components/Feedback';
import { fetchDoctors } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { getApiErrorMessage } from '../utils/format';

const PAGE_SIZE = 6;

const normalizeText = (value) =>
  String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

const SORTERS = {
  'name-asc': (a, b) => a.name.localeCompare(b.name),
  'rating-desc': (a, b) =>
    Number(b.rating) - Number(a.rating) || a.name.localeCompare(b.name),
  'experience-desc': (a, b) =>
    Number(b.experience) - Number(a.experience) || a.name.localeCompare(b.name),
};

export function Component() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [specialty, setSpecialty] = useState('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState('name-asc');
  const [page, setPage] = useState(1);
  const resultsRef = useRef(null);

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
    const tokens = normalizeText(debouncedSearch).split(/\s+/).filter(Boolean);
    const result = doctors.filter((doctor) => {
      const haystack = normalizeText(
        `${doctor.name} ${doctor.specialty} ${doctor.description}`
      );
      const matchesQuery = tokens.every((token) => haystack.includes(token));
      const matchesSpecialty =
        specialty === 'All' || doctor.specialty === specialty;
      const matchesFavorite =
        !favoritesOnly || favorites.includes(doctor.id);
      return matchesQuery && matchesSpecialty && matchesFavorite;
    });
    return [...result].sort(SORTERS[sortBy] || SORTERS['name-asc']);
  }, [doctors, debouncedSearch, specialty, favoritesOnly, favorites, sortBy]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, specialty, favoritesOnly, sortBy]);

  const hasFilters =
    searchTerm.trim() !== '' || specialty !== 'All' || favoritesOnly;

  const clearFilters = () => {
    setSearchTerm('');
    setSpecialty('All');
    setFavoritesOnly(false);
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const totalPages = Math.max(1, Math.ceil(filteredDoctors.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const visibleDoctors = filteredDoctors.slice(pageStart, pageStart + PAGE_SIZE);
  const rangeStart = filteredDoctors.length === 0 ? 0 : pageStart + 1;
  const rangeEnd = Math.min(pageStart + PAGE_SIZE, filteredDoctors.length);

  return (
    <>
      {/* Hero */}
      <section className="bg-surface border-b border-outline">
        <div className="max-w-[1280px] mx-auto px-xl py-3xl grid grid-cols-1 lg:grid-cols-12 gap-2xl items-center">
          <div className="lg:col-span-7 flex flex-col gap-xl">
            <div className="inline-flex items-center gap-sm self-start px-md py-xs rounded-full bg-teal-soft border border-outline text-secondary">
              <span className="material-symbols-outlined text-[16px] text-teal" aria-hidden="true">verified</span>
              <span className="font-body text-label-md">{loading ? '—' : `${doctors.length}+ Board-Certified Specialists`}</span>
            </div>

            <div className="flex flex-col gap-md">
              <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
                Your Health, Our Priority.
              </h1>
              <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
                Find trusted doctors and book your next appointment with confidence. Transparent availability, verified reviews, and instant confirmation.
              </p>
            </div>

            <form className="bg-surface border border-outline rounded-lg p-sm shadow-sm grid grid-cols-1 md:grid-cols-12 gap-sm items-center" onSubmit={handleSearchSubmit}>
              <div className="md:col-span-5 relative flex items-center">
                <span className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-sm pointer-events-none" aria-hidden="true">search</span>
                <input
                  type="search"
                  placeholder="Doctor name or specialty"
                  aria-label="Doctor name or specialty"
                  className="w-full rounded-sm border-0 bg-transparent pl-2xl pr-sm py-md font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:ring-0"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
              </div>
              <div className="md:col-span-4 relative flex items-center">
                <span className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-sm pointer-events-none" aria-hidden="true">location_on</span>
                <input
                  type="text"
                  value="San Francisco, CA"
                  aria-label="Location"
                  className="w-full rounded-sm border-0 bg-transparent pl-2xl pr-sm py-md font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:ring-0"
                  readOnly
                />
              </div>
              <div className="md:col-span-3">
                <button type="submit" className="w-full px-lg py-md rounded-md bg-primary text-on-primary font-body text-label-lg hover:opacity-90 transition-opacity">
                  Search
                </button>
              </div>
            </form>

            <div className="flex items-center gap-lg flex-wrap">
              <Link to="/appointments/new" className="px-lg py-sm rounded-md bg-primary text-on-primary font-body text-label-lg hover:opacity-90 transition-opacity">
                Book an Appointment
              </Link>
              <Link to="/appointments" className="px-lg py-sm rounded-md border border-outline bg-surface text-on-surface font-body text-label-lg hover:bg-surface-container transition-colors">
                View My Appointments
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-3 gap-md">
            <div className="bg-surface border border-outline rounded-lg p-lg text-center">
              <span className="font-headline text-headline-md text-on-surface block tabular-nums">{loading ? '—' : doctors.length}</span>
              <span className="font-body text-body-sm text-on-surface-variant">Doctors available</span>
            </div>
            <div className="bg-surface border border-outline rounded-lg p-lg text-center">
              <span className="font-headline text-headline-md text-on-surface block tabular-nums">{loading ? '—' : specialties.length}</span>
              <span className="font-body text-body-sm text-on-surface-variant">Specialties</span>
            </div>
            <div className="bg-surface border border-outline rounded-lg p-lg text-center">
              <span className="font-headline text-headline-md text-on-surface block">24/7</span>
              <span className="font-body text-body-sm text-on-surface-variant">Online booking</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Specialties */}
      {!loading && !error && specialties.length > 0 && (
        <section className="max-w-[1280px] mx-auto px-xl py-3xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-md mb-xl">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Featured Specialties</h2>
              <p className="font-body text-body-md text-on-surface-variant mt-xs">Browse doctors by the care you need.</p>
            </div>
            <button type="button" onClick={() => setSpecialty('All')} className="inline-flex items-center gap-xs font-body text-label-lg text-primary hover:underline">
              View all specialties
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-lg">
            {specialties.slice(0, 6).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSpecialty(item)}
                className={`h-full bg-surface border rounded-lg p-xl hover:border-primary hover:shadow-sm transition-colors flex flex-col justify-between gap-lg text-left ${
                  specialty === item ? 'border-primary shadow-sm' : 'border-outline'
                }`}
              >
                <span className={`inline-flex items-center justify-center w-11 h-11 rounded-md ${specialty === item ? 'bg-primary text-on-primary' : 'bg-primary-soft text-primary'}`}>
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">medical_services</span>
                </span>
                <div>
                  <h3 className="font-headline text-title-md text-on-surface">{item}</h3>
                  <p className="font-body text-body-sm text-on-surface-variant mt-xs tabular-nums">
                    {doctors.filter((d) => d.specialty === item).length} specialists
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Doctors list */}
      <section ref={resultsRef} className="max-w-[1280px] mx-auto px-xl pb-3xl scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-md mb-xl">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">Our Doctors</h2>
            <p className="font-body text-body-md text-on-surface-variant mt-xs">Use search, filters, or sorting to find the right specialist.</p>
          </div>
          {!loading && !error && (
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
              Showing {rangeStart}–{rangeEnd} of {filteredDoctors.length} doctors
            </span>
          )}
        </div>

        <div className="bg-surface border border-outline rounded-lg p-md shadow-sm flex flex-col lg:flex-row gap-md items-stretch lg:items-center mb-xl">
          <div className="flex-1 relative flex items-center">
            <span className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-md pointer-events-none" aria-hidden="true">search</span>
            <input
              id="doctor-search"
              type="search"
              placeholder="Search doctors by name or specialty..."
              aria-label="Search doctors by name or specialty"
              className="w-full rounded-sm border-0 bg-transparent pl-3xl pr-md py-md font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:ring-0"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
            {searchTerm && (
              <button type="button" className="absolute right-md text-on-surface-variant hover:text-on-surface" onClick={() => setSearchTerm('')} aria-label="Clear search">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-md">
            <select
              id="specialty-filter"
              className="rounded-sm border border-outline bg-surface px-md py-md font-body text-body-md text-on-surface focus:ring-2 focus:ring-primary/30"
              value={specialty}
              onChange={(event) => setSpecialty(event.target.value)}
              aria-label="Filter by specialty"
            >
              <option value="All">All specialties</option>
              {specialties.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>

            <select
              id="doctor-sort"
              className="rounded-sm border border-outline bg-surface px-md py-md font-body text-body-md text-on-surface focus:ring-2 focus:ring-primary/30"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              aria-label="Sort doctors"
            >
              <option value="name-asc">Name A–Z</option>
              <option value="rating-desc">Highest rated</option>
              <option value="experience-desc">Most experienced</option>
            </select>

            <label className="inline-flex items-center gap-sm px-md py-md rounded-sm border border-outline bg-surface font-body text-body-md text-on-surface cursor-pointer">
              <input type="checkbox" className="accent-primary" checked={favoritesOnly} onChange={(event) => setFavoritesOnly(event.target.checked)} />
              Favorites only
            </label>

            {hasFilters && (
              <button type="button" className="px-md py-md rounded-sm border border-outline bg-surface text-on-surface font-body text-body-md hover:bg-surface-container transition-colors" onClick={clearFilters}>
                Clear
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-xl" aria-label="Loading doctors">
            {Array.from({ length: PAGE_SIZE }).map((_, index) => (
              <DoctorCardSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <ErrorMessage title="Could not load doctors" message={error} onRetry={loadDoctors} />
        ) : filteredDoctors.length === 0 ? (
          <EmptyState
            icon="🩺"
            title={doctors.length === 0 ? 'No doctors available' : 'No doctors match your search'}
            message={doctors.length === 0 ? 'The API returned an empty list. Please try again later.' : 'Try a different name or specialty, or clear the filters to see all doctors.'}
            action={
              hasFilters ? (
                <button type="button" className="px-lg py-sm rounded-md border border-outline bg-surface text-on-surface font-body text-label-lg hover:bg-surface-container transition-colors" onClick={clearFilters}>
                  Clear filters
                </button>
              ) : (
                <button type="button" className="px-lg py-sm rounded-md bg-primary text-on-primary font-body text-label-lg hover:opacity-90 transition-opacity" onClick={loadDoctors}>
                  Reload
                </button>
              )
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-xl">
              {visibleDoctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
            <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} />
          </>
        )}
      </section>
    </>
  );
}

export default Component;
