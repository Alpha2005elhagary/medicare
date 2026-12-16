import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useAppStore } from './useAppStore';

export const DEMO_ACCOUNT = {
  name: 'Alex Morgan',
  email: 'demo@medicare.app',
  password: 'demo1234',
};

/** Hashes a password with SHA-256 before storing it locally. */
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

/**
 * Simple client-side authentication (bonus feature).
 * Accounts and the active session are persisted in localStorage.
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      users: [],
      currentUser: null,
      // Timestamp of the last manual sign out (not persisted). Used briefly so
      // protected routes redirect to Home instead of Login after sign out.
      signOutAt: 0,

      signUp: async ({ fullName, email, password }) => {
        const normalizedEmail = email.trim().toLowerCase();
        if (get().users.some((user) => user.email === normalizedEmail)) {
          throw new Error('An account with this email already exists.');
        }
        const passwordHash = await hashPassword(password);
        const user = {
          name: fullName.trim(),
          email: normalizedEmail,
          passwordHash,
        };
        set((state) => ({
          users: [...state.users, user],
          currentUser: { name: user.name, email: user.email },
        }));
        useAppStore
          .getState()
          .updateProfile({ fullName: user.name, email: user.email, phone: '' });
        return user;
      },

      signIn: async ({ email, password }) => {
        const normalizedEmail = email.trim().toLowerCase();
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
        const profile = useAppStore.getState().profile;
        if (profile.email !== user.email) {
          useAppStore
            .getState()
            .updateProfile({ fullName: user.name, email: user.email, phone: '' });
        }
        return user;
      },

      signInDemo: async () => {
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
        useAppStore.getState().updateProfile({
          fullName: demo.name,
          email: demo.email,
          phone: '+20 100 123 4567',
        });
        return demo;
      },

      signOut: () => set({ currentUser: null, signOutAt: Date.now() }),
    }),
    {
      name: 'medicare-auth-store',
      partialize: (state) => ({
        users: state.users,
        currentUser: state.currentUser,
      }),
    }
  )
);
