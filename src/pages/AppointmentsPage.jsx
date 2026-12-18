import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import ConfirmDialog from '../components/ConfirmDialog';
import RescheduleModal from '../components/RescheduleModal';
import Pagination from '../components/Pagination';
import {
  AppointmentCardSkeleton,
  EmptyState,
  ErrorMessage,
} from '../components/Feedback';
import { useToast } from '../components/ToastProvider';
import { useAuthStore } from '../stores/useAuthStore';
import {
  deleteAppointment,
  fetchAppointments,
  updateAppointment,
} from '../services/api';
import {
  formatDate,
  getApiErrorMessage,
  timeToMinutes,
  todayISO,
} from '../utils/format';

const PAGE_SIZE = 4;

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
];

const SORTS = [
  { id: 'date-asc', label: 'Date: soonest first' },
  { id: 'date-desc', label: 'Date: latest first' },
  { id: 'created-desc', label: 'Recently booked' },
];

function sortAppointments(list, sortBy) {
  const copy = [...list];
  if (sortBy === 'date-desc') {
    return copy.sort(
      (a, b) =>
        (b.date || '').localeCompare(a.date || '') ||
        timeToMinutes(b.time) - timeToMinutes(a.time)
    );
  }
  if (sortBy === 'created-desc') {
    return copy.sort((a, b) =>
      (b.createdAt || '').localeCompare(a.createdAt || '')
    );
  }
  return copy.sort(
    (a, b) =>
      (a.date || '').localeCompare(b.date || '') ||
      timeToMinutes(a.time) - timeToMinutes(b.time)
  );
}

export function Component() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [sortBy, setSortBy] = useState('date-asc');
  const [page, setPage] = useState(1);
  const [appointmentToEdit, setAppointmentToEdit] = useState(null);
  const [appointmentToDelete, setAppointmentToDelete] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { addToast } = useToast();
  const currentUser = useAuthStore((state) => state.currentUser);
  const userId = currentUser?.email || '';

  const today = todayISO();

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAppointments();
      setAppointments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load your appointments.'));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  useEffect(() => {
    setPage(1);
    setActiveTab('all');
    setSortBy('date-asc');
  }, [userId]);

  useEffect(() => {
    setPage(1);
  }, [activeTab, sortBy]);

  const counts = useMemo(
    () => ({
      all: appointments.length,
      upcoming: appointments.filter((item) => item.date >= today).length,
      past: appointments.filter((item) => item.date < today).length,
    }),
    [appointments, today]
  );

  const visibleAppointments = useMemo(() => {
    const sorted = sortAppointments(appointments, sortBy);
    if (activeTab === 'upcoming') {
      return sorted.filter((item) => item.date >= today);
    }
    if (activeTab === 'past') {
      return sorted.filter((item) => item.date < today);
    }
    return sorted;
  }, [appointments, activeTab, sortBy, today]);

  const totalPages = Math.max(1, Math.ceil(visibleAppointments.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pagedAppointments = visibleAppointments.slice(pageStart, pageStart + PAGE_SIZE);

  const handleReschedule = async (values) => {
    if (!appointmentToEdit) return;
    setSaving(true);
    try {
      const updated = await updateAppointment(appointmentToEdit.id, {
        date: values.date,
        time: values.time,
        note: values.note ?? '',
      });
      setAppointments((current) =>
        current.map((item) => (item.id === appointmentToEdit.id ? updated : item))
      );
      addToast('Appointment rescheduled successfully.', 'success');
      setAppointmentToEdit(null);
    } catch (err) {
      addToast(
        getApiErrorMessage(err, 'Could not reschedule the appointment. Please try again.'),
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!appointmentToDelete) return;
    setDeleting(true);
    try {
      await deleteAppointment(appointmentToDelete.id);
      setAppointments((current) =>
        current.filter((item) => item.id !== appointmentToDelete.id)
      );
      addToast('Appointment cancelled and removed.', 'success');
      setAppointmentToDelete(null);
    } catch (err) {
      addToast(
        getApiErrorMessage(err, 'Could not cancel the appointment. Please try again.'),
        'error'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-xl py-3xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-md mb-xl">
        <div>
          <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-teal-soft text-secondary font-body text-label-md mb-md">
            My Appointments
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">Manage your visits</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-xs max-w-prose">
            Reschedule or cancel any appointment. Changes are saved to the API.
          </p>
        </div>
        <Link to="/appointments/new" className="px-lg py-md rounded-md bg-primary text-on-primary font-body text-label-lg hover:opacity-90 transition-opacity">
          + Book New Appointment
        </Link>
      </div>

      {loading ? (
        <div className="flex flex-col gap-md" aria-label="Loading appointments">
          {Array.from({ length: 3 }).map((_, index) => (
            <AppointmentCardSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        <ErrorMessage title="Could not load appointments" message={error} onRetry={loadAppointments} />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon="📅"
          title="No appointments yet"
          message="Book your first appointment with one of our doctors."
          action={
            <Link to="/appointments/new" className="px-lg py-sm rounded-md bg-primary text-on-primary font-body text-label-lg hover:opacity-90 transition-opacity">
              Book an Appointment
            </Link>
          }
        />
      ) : (
        <>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-md mb-xl">
            <div className="flex flex-wrap gap-sm" role="tablist" aria-label="Filter appointments">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`tab inline-flex items-center gap-xs px-md py-sm rounded-md font-body text-label-lg transition-colors ${
                    activeTab === tab.id
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface border border-outline text-on-surface hover:bg-surface-container'
                  }`}
                >
                  {tab.label}
                  <span className={`inline-flex items-center justify-center min-w-5 h-5 px-xs rounded-full text-label-md tabular-nums ${
                    activeTab === tab.id ? 'bg-on-primary/20 text-on-primary' : 'bg-surface-container text-on-surface-variant'
                  }`}>
                    {counts[tab.id]}
                  </span>
                </button>
              ))}
            </div>

            <label className="flex items-center gap-sm font-body text-body-md text-on-surface-variant" htmlFor="appointment-sort">
              <span>Sort by</span>
              <select
                id="appointment-sort"
                className="rounded-md border border-outline bg-surface px-md py-sm font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                {SORTS.map((option) => (
                  <option key={option.id} value={option.id}>{option.label}</option>
                ))}
              </select>
            </label>
          </div>

          {visibleAppointments.length === 0 ? (
            <EmptyState
              icon="🗂️"
              title="Nothing in this view"
              message="You have no appointments in this tab."
              action={
                <button type="button" className="px-lg py-sm rounded-md border border-outline bg-surface text-on-surface font-body text-label-lg hover:bg-surface-container transition-colors" onClick={() => setActiveTab('all')}>
                  Show all appointments
                </button>
              }
            />
          ) : (
            <>
              <div className="flex flex-col gap-md">
                {pagedAppointments.map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    busy={saving || deleting}
                    onReschedule={setAppointmentToEdit}
                    onCancel={setAppointmentToDelete}
                  />
                ))}
              </div>
              <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} />
            </>
          )}
        </>
      )}

      {appointmentToEdit && (
        <RescheduleModal
          key={appointmentToEdit.id}
          appointment={appointmentToEdit}
          saving={saving}
          onClose={() => {
            if (!saving) setAppointmentToEdit(null);
          }}
          onSave={handleReschedule}
        />
      )}

      {appointmentToDelete && (
        <ConfirmDialog
          title="Cancel appointment?"
          message={`This will cancel your appointment with ${appointmentToDelete.doctorName} on ${formatDate(appointmentToDelete.date)} at ${appointmentToDelete.time}. This action cannot be undone.`}
          confirmLabel="Cancel Appointment"
          cancelLabel="Keep Appointment"
          busy={deleting}
          onConfirm={confirmDelete}
          onClose={() => {
            if (!deleting) setAppointmentToDelete(null);
          }}
        />
      )}
    </div>
  );
}

export default Component;
