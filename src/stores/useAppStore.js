import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Global app state:
 * - favorite doctors (persisted in localStorage)
 * - theme preference (persisted)
 * - simple patient profile data (persisted)
 */
export const useAppStore = create(
  persist(
    (set, get) => ({
      favorites: [],
      toggleFavorite: (doctorId) =>
        set((state) => ({
          favorites: state.favorites.includes(doctorId)
            ? state.favorites.filter((id) => id !== doctorId)
            : [...state.favorites, doctorId],
        })),
      clearFavorites: () => set({ favorites: [] }),
      isFavorite: (doctorId) => get().favorites.includes(doctorId),

      theme: 'light',
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),

      profile: {
        fullName: 'Alex Morgan',
        email: 'alex.morgan@example.com',
        phone: '+20 100 123 4567',
        avatar: '',
      },
      updateProfile: (profile) =>
        set((state) => ({ profile: { ...state.profile, ...profile } })),
    }),
    {
      name: 'medicare-app-store',
    }
  )
);
