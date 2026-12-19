export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const DEFAULT_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:30 AM',
  '01:00 PM',
  '02:30 PM',
  '04:00 PM',
  '05:30 PM',
];

/** Returns today's date as YYYY-MM-DD in local time (safe for date inputs). */
export function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10);
}

/** Formats YYYY-MM-DD into a friendly date, e.g. "Mon, Dec 22, 2026". */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** Converts "09:30 AM" to minutes from midnight for sorting. */
export function timeToMinutes(time = '') {
  const match = /^(\d{1,2}):(\d{2})\s?(AM|PM)$/i.exec(time.trim());
  if (!match) return 0;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

export function initials(name = '') {
  return name
    .replace(/^Dr\.?\s*/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

/** Returns the short week-day name (Sun..Sat) of a YYYY-MM-DD value. */
export function dayNameFor(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? '' : DAYS[date.getDay()];
}

export function getApiErrorMessage(
  error,
  fallback = 'Something went wrong. Please try again.'
) {
  if (error?.code === 'permission-denied') {
    return 'Permission denied. Check the Firestore security rules.';
  }
  if (error?.code === 'unavailable') {
    return 'Cannot reach Firebase. Check your internet connection and try again.';
  }
  if (error?.code === 'failed-precondition') {
    return 'Firestore is not ready. Create the Firestore database and try again.';
  }
  if (error?.code === 'ECONNABORTED') {
    return 'The request timed out. Please check that the API server is running.';
  }
  const serverMessage = error?.response?.data?.message;
  if (typeof serverMessage === 'string' && serverMessage.trim()) {
    return serverMessage;
  }
  if (error?.response?.status === 401) {
    return 'Your session has expired. Please sign in again.';
  }
  if (error?.response?.status === 404) {
    return 'The requested item was not found.';
  }
  if (error?.response) {
    return `Server error (${error.response.status}). Please try again.`;
  }
  if (error?.request) {
    return 'Cannot reach the API server. Check your connection and make sure the backend is running.';
  }
  return error?.message || fallback;
}
