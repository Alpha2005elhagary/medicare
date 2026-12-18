const AUTH_STORAGE_KEY = 'medicare-auth-store';

let accessToken = '';

/** Keeps the JWT in memory for the Axios interceptor and clears it on sign out. */
export function setAccessToken(token) {
  accessToken = token || '';
}

/** Reads the JWT. Recovers it from localStorage before the auth store rehydrates. */
export function getAccessToken() {
  if (accessToken) return accessToken;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return '';
    const parsed = JSON.parse(raw);
    accessToken = parsed?.state?.token || '';
    return accessToken;
  } catch {
    return '';
  }
}
