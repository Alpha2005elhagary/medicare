import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { onAuthStateChanged } from 'firebase/auth';
import {
  DEMO_ACCOUNT,
  demoLogin,
  fetchCurrentUser,
  loginUser,
  registerUser,
  signOutUser,
} from '../services/api';
import { auth, isFirebaseMode } from '../services/firebase';
import { setAccessToken } from '../services/tokenStore';
import { useAppStore } from './useAppStore';

export { DEMO_ACCOUNT };

const FIREBASE_ERROR_MESSAGES = {
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/invalid-credential': 'Invalid email or password.',
  'auth/invalid-login-credentials': 'Invalid email or password.',
  'auth/wrong-password': 'Invalid email or password.',
  'auth/user-not-found': 'Invalid email or password.',
  'auth/operation-not-allowed':
    'Email/Password sign-in is not enabled for this Firebase project.',
  'auth/too-many-requests': 'Too many attempts. Please try again later.',
  'auth/network-request-failed':
    'Network error. Check your connection and try again.',
  'auth/user-disabled': 'This account has been disabled.',
};

function getAuthErrorMessage(error, fallback) {
  if (error?.code && FIREBASE_ERROR_MESSAGES[error.code]) {
    return FIREBASE_ERROR_MESSAGES[error.code];
  }
  const serverMessage = error?.response?.data?.message;
  if (typeof serverMessage === 'string' && serverMessage.trim()) {
    return serverMessage;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'The request timed out. Please check that the API server is running.';
  }
  if (error?.request && !error?.response) {
    return 'Cannot reach the API server. Check your connection and make sure the backend is running.';
  }
  return error?.message || fallback;
}

/** Builds the app user object from the API/Firebase user shape. */
function toAppUser(user) {
  const email = (user?.email || '').toLowerCase();
  const fallbackName = email
    .split('@')[0]
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
  return {
    uid: user?.uid ? String(user.uid) : email,
    name: user?.name || fallbackName || 'Patient',
    email,
  };
}

/** Keeps the persisted patient profile in sync with the signed-in account. */
function syncProfileForUser(user, { phone } = {}) {
  const store = useAppStore.getState();
  const profile = store.profile;
  const nextProfile = {
    fullName: user.name,
    email: user.email,
    phone:
      phone !== undefined
        ? phone
        : profile.email === user.email
          ? profile.phone
          : '',
  };
  if (
    profile.fullName !== nextProfile.fullName ||
    profile.email !== nextProfile.email ||
    profile.phone !== nextProfile.phone
  ) {
    store.updateProfile(nextProfile);
  }
}

/**
 * Authentication:
 * - Firebase mode (VITE_FIREBASE_* values present): Firebase Authentication (Email/Password).
 * - .NET API mode: JWT bearer tokens from /api/auth/*.
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      token: '',
      currentUser: null,
      // False while a saved session is checked (Firebase or API).
      authReady: !isFirebaseMode,
      // Timestamp of the last manual sign out (not persisted). Used briefly so
      // protected routes redirect to Home instead of Login after sign out.
      signOutAt: 0,

      signUp: async ({ fullName, email, password }) => {
        try {
          const data = await registerUser({ fullName, email, password });
          const user = toAppUser(data.user);
          const token = data.token || '';
          setAccessToken(token);
          set({ token, currentUser: user, signOutAt: 0, authReady: true });
          syncProfileForUser(user, { phone: '' });
          return user;
        } catch (error) {
          throw new Error(
            getAuthErrorMessage(error, 'Could not create the account. Please try again.')
          );
        }
      },

      signIn: async ({ email, password }) => {
        try {
          const data = await loginUser({ email, password });
          const user = toAppUser(data.user);
          const token = data.token || '';
          setAccessToken(token);
          set({ token, currentUser: user, signOutAt: 0, authReady: true });
          syncProfileForUser(user);
          return user;
        } catch (error) {
          throw new Error(
            getAuthErrorMessage(error, 'Could not sign in. Please try again.')
          );
        }
      },

      signInDemo: async () => {
        try {
          const data = await demoLogin();
          const user = toAppUser(data.user);
          const token = data.token || '';
          setAccessToken(token);
          set({ token, currentUser: user, signOutAt: 0, authReady: true });
          syncProfileForUser(user, { phone: '+20 100 123 4567' });
          return user;
        } catch (error) {
          throw new Error(
            getAuthErrorMessage(error, 'Could not open the demo account. Please try again.')
          );
        }
      },

      signOut: async () => {
        try {
          await signOutUser();
        } finally {
          setAccessToken('');
          set({ token: '', currentUser: null, signOutAt: Date.now() });
        }
      },

      /** Checks the saved session (Firebase Auth state or JWT) on startup. */
      restoreSession: async () => {
        if (isFirebaseMode) {
          try {
            if (auth?.authStateReady) await auth.authStateReady();
          } catch {
            // Fall through: no signed-in user.
          }
          const fbUser = auth?.currentUser;
          if (!fbUser) {
            set({ token: '', currentUser: null, authReady: true });
            return;
          }
          const user = toAppUser({
            uid: fbUser.uid,
            name: fbUser.displayName,
            email: fbUser.email,
          });
          set({ token: '', currentUser: user, authReady: true });
          syncProfileForUser(user);
          return;
        }

        const token = get().token;
        if (!token) {
          set({ authReady: true });
          return;
        }
        setAccessToken(token);
        try {
          const account = await fetchCurrentUser();
          const user = toAppUser(account);
          set({ currentUser: user, authReady: true });
        } catch {
          setAccessToken('');
          set({ token: '', currentUser: null, authReady: true });
        }
      },
    }),
    {
      name: 'medicare-auth-store',
      version: 4,
      migrate: (persisted) => persisted || {},
      partialize: (state) =>
        isFirebaseMode
          ? {}
          : { token: state.token, currentUser: state.currentUser },
      merge: (persisted, current) => {
        if (isFirebaseMode) {
          // Firebase restores the real session; ignore any old API token.
          setAccessToken('');
          return { ...current, token: '', currentUser: null, authReady: false };
        }
        const saved = persisted || {};
        const token = saved.token || '';
        setAccessToken(token);
        return {
          ...current,
          token,
          currentUser: token ? saved.currentUser || null : null,
          authReady: !token,
        };
      },
    }
  )
);

if (isFirebaseMode && auth) {
  onAuthStateChanged(auth, (fbUser) => {
    if (!fbUser) {
      useAuthStore.setState({ currentUser: null, authReady: true });
      return;
    }
    const state = useAuthStore.getState();
    const email = (fbUser.email || '').toLowerCase();
    const preferredName =
      state.currentUser?.email === email ? state.currentUser.name : '';
    const user = toAppUser({
      uid: fbUser.uid,
      name: fbUser.displayName || preferredName,
      email,
    });
    useAuthStore.setState({ currentUser: user, authReady: true });
  });
}
