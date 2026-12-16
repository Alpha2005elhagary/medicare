import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { auth, isFirebaseMode } from '../services/firebase';
import { useAppStore } from './useAppStore';

export const DEMO_ACCOUNT = {
  name: 'Alex Morgan',
  email: 'demo@medicare.app',
  password: 'demo1234',
};

/** Hashes a password with SHA-256 before storing it locally (local fallback only). */
export async function hashPassword(password) {
  const bytes = new TextEncoder().encode(`medicare:${password}`);
  if (globalThis.crypto?.subtle) {
    const buffer = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(buffer))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback for non-secure contexts where SubtleCrypto is unavailable.
  let hash = 2166136261;
  for (const byte of bytes) {
    hash ^= byte;
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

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

function getFirebaseErrorMessage(error) {
  return (
    FIREBASE_ERROR_MESSAGES[error?.code] ||
    error?.message ||
    'Could not complete the request. Please try again.'
  );
}

/** Builds the app user object from a Firebase Auth user. */
function toAppUser(fbUser, preferredName = '') {
  const email = (fbUser.email || '').toLowerCase();
  const fallback = email.split('@')[0].replace(/[._-]+/g, ' ');
  const name =
    fbUser.displayName ||
    preferredName ||
    fallback.replace(/\b\w/g, (char) => char.toUpperCase());
  return { name, email, uid: fbUser.uid };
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
 * - Firebase mode: Firebase Authentication (Email/Password).
 * - Local fallback (no Firebase config): accounts in localStorage.
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      users: [],
      currentUser: null,
      // Timestamp of the last manual sign out (not persisted). Used briefly so
      // protected routes redirect to Home instead of Login after sign out.
      signOutAt: 0,
      // Firebase restores the session asynchronously. Protected routes wait for this.
      authReady: !isFirebaseMode,

      signUp: async ({ fullName, email, password }) => {
        const normalizedEmail = email.trim().toLowerCase();
        const name = fullName.trim();

        if (isFirebaseMode) {
          try {
            const credential = await createUserWithEmailAndPassword(
              auth,
              normalizedEmail,
              password
            );
            try {
              await updateProfile(credential.user, { displayName: name });
            } catch {
              // The name is still kept in the local session and profile.
            }
            const user = { name, email: normalizedEmail, uid: credential.user.uid };
            set({ currentUser: user, signOutAt: 0, authReady: true });
            syncProfileForUser(user, { phone: '' });
            return user;
          } catch (error) {
            throw new Error(getFirebaseErrorMessage(error));
          }
        }

        if (get().users.some((user) => user.email === normalizedEmail)) {
          throw new Error('An account with this email already exists.');
        }
        const passwordHash = await hashPassword(password);
        const user = {
          name,
          email: normalizedEmail,
          passwordHash,
        };
        set((state) => ({
          users: [...state.users, user],
          currentUser: { name: user.name, email: user.email },
        }));
        syncProfileForUser(user, { phone: '' });
        return user;
      },

      signIn: async ({ email, password }) => {
        const normalizedEmail = email.trim().toLowerCase();

        if (isFirebaseMode) {
          try {
            const credential = await signInWithEmailAndPassword(
              auth,
              normalizedEmail,
              password
            );
            const user = toAppUser(credential.user);
            set({ currentUser: user, signOutAt: 0, authReady: true });
            syncProfileForUser(user);
            return user;
          } catch (error) {
            throw new Error(getFirebaseErrorMessage(error));
          }
        }

        const passwordHash = await hashPassword(password);
        const user = get().users.find(
          (item) =>
            item.email === normalizedEmail && item.passwordHash === passwordHash
        );
        if (!user) {
          throw new Error('Invalid email or password.');
        }
        set({
          currentUser: { name: user.name, email: user.email },
          signOutAt: 0,
        });
        syncProfileForUser(user);
        return user;
      },

      signInDemo: async () => {
        if (isFirebaseMode) {
          const demoUser = {
            name: DEMO_ACCOUNT.name,
            email: DEMO_ACCOUNT.email,
          };
          try {
            let credential;
            try {
              credential = await signInWithEmailAndPassword(
                auth,
                DEMO_ACCOUNT.email,
                DEMO_ACCOUNT.password
              );
            } catch (error) {
              const missingAccount = [
                'auth/invalid-credential',
                'auth/invalid-login-credentials',
                'auth/user-not-found',
                'auth/wrong-password',
              ].includes(error?.code);
              if (!missingAccount) throw error;
              credential = await createUserWithEmailAndPassword(
                auth,
                DEMO_ACCOUNT.email,
                DEMO_ACCOUNT.password
              );
              try {
                await updateProfile(credential.user, {
                  displayName: DEMO_ACCOUNT.name,
                });
              } catch {
                // The name is still kept in the local session and profile.
              }
            }
            const user = {
              ...demoUser,
              uid: credential.user.uid,
            };
            set({ currentUser: user, signOutAt: 0, authReady: true });
            syncProfileForUser(user, { phone: '+20 100 123 4567' });
            return user;
          } catch (error) {
            throw new Error(getFirebaseErrorMessage(error));
          }
        }

        let demo = get().users.find((item) => item.email === DEMO_ACCOUNT.email);
        if (!demo) {
          demo = {
            name: DEMO_ACCOUNT.name,
            email: DEMO_ACCOUNT.email,
            passwordHash: await hashPassword(DEMO_ACCOUNT.password),
          };
          set((state) => ({ users: [...state.users, demo] }));
        }
        set({
          currentUser: { name: demo.name, email: demo.email },
          signOutAt: 0,
        });
        syncProfileForUser(demo, { phone: '+20 100 123 4567' });
        return demo;
      },

      signOut: async () => {
        if (isFirebaseMode) {
          try {
            await firebaseSignOut(auth);
          } finally {
            set({ currentUser: null, signOutAt: Date.now() });
          }
          return;
        }
        set({ currentUser: null, signOutAt: Date.now() });
      },
    }),
    {
      name: 'medicare-auth-store',
      version: 2,
      partialize: (state) =>
        isFirebaseMode
          ? {}
          : { users: state.users, currentUser: state.currentUser },
      merge: (persisted, current) => {
        if (isFirebaseMode) {
          // Firebase restores the real session; ignore any old local accounts.
          return { ...current, users: [], currentUser: null, authReady: false };
        }
        return { ...current, ...(persisted || {}), authReady: true };
      },
    }
  )
);

if (isFirebaseMode && auth) {
  onAuthStateChanged(auth, (fbUser) => {
    const state = useAuthStore.getState();
    if (!fbUser) {
      useAuthStore.setState({ currentUser: null, authReady: true });
      return;
    }
    const preferredName =
      state.currentUser?.email === (fbUser.email || '').toLowerCase()
        ? state.currentUser.name
        : '';
    const user = toAppUser(fbUser, preferredName);
    useAuthStore.setState({ currentUser: user, authReady: true });
    syncProfileForUser(user);
  });
}
