import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useToast } from '../components/ToastProvider';
import { fetchDoctors } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import { useAuthStore } from '../stores/useAuthStore';
import { initials } from '../utils/format';

export function Component() {
  const profile = useAppStore((state) => state.profile);
  const updateProfile = useAppStore((state) => state.updateProfile);
  const favorites = useAppStore((state) => state.favorites);
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);
  const clearFavorites = useAppStore((state) => state.clearFavorites);
  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const { addToast } = useToast();
  const currentUser = useAuthStore((state) => state.currentUser);
  const signOut = useAuthStore((state) => state.signOut);

  const [favoriteDoctors, setFavoriteDoctors] = useState([]);
  const [favoritesLoading, setFavoritesLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: profile });

  useEffect(() => {
    reset(profile);
  }, [profile, reset]);

  useEffect(() => {
    if (favorites.length === 0) {
      setFavoriteDoctors([]);
      setFavoritesLoading(false);
      return undefined;
    }
    let active = true;
    setFavoritesLoading(true);
    fetchDoctors()
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : [];
        setFavoriteDoctors(list.filter((doctor) => favorites.includes(doctor.id)));
      })
      .catch(() => {
        if (active) setFavoriteDoctors([]);
      })
      .finally(() => {
        if (active) setFavoritesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [favorites]);

  const onSubmit = (values) => {
    updateProfile({
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
    });
    addToast('Profile saved successfully.', 'success');
  };

  const handleSignOut = async () => {
    await signOut();
    addToast('Signed out successfully.', 'info');
  };

  return (
    <div className="container page-section">
      <div className="page-heading">
        <span className="eyebrow">Profile &amp; Settings</span>
        <h1>Your account</h1>
        <p className="muted">
          Update your contact details, manage favorite doctors, and choose your
          theme.
        </p>
      </div>

      <div className="profile-layout">
        <form className="form-card" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="profile-form-head">
            <span className="profile-avatar" aria-hidden="true">
              {initials(profile.fullName) || 'AM'}
            </span>
            <div>
              <h2>Patient Profile</h2>
              <p className="muted">
                Saved with Zustand and persisted in localStorage.
              </p>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group full">
              <label htmlFor="fullName">
                Full Name <span className="required">*</span>
              </label>
              <input
                id="fullName"
                type="text"
                autoComplete="name"
                className={`input ${errors.fullName ? 'input-error' : ''}`}
                {...register('fullName', {
                  required: 'Full name is required',
                  minLength: {
                    value: 3,
                    message: 'Name must be at least 3 characters',
                  },
                })}
              />
              {errors.fullName && (
                <p className="error-text" role="alert">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="profile-email">
                Email <span className="required">*</span>
              </label>
              <input
                id="profile-email"
                type="email"
                autoComplete="email"
                className={`input ${errors.email ? 'input-error' : ''}`}
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Enter a valid email address',
                  },
                })}
              />
              {errors.email && (
                <p className="error-text" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="profile-phone">
                Phone <span className="required">*</span>
              </label>
              <input
                id="profile-phone"
                type="tel"
                autoComplete="tel"
                className={`input ${errors.phone ? 'input-error' : ''}`}
                {...register('phone', {
                  required: 'Phone number is required',
                  pattern: {
                    value: /^[0-9+\-\s()]{7,18}$/,
                    message: 'Enter a valid phone number (7–18 digits)',
                  },
                })}
              />
              {errors.phone && (
                <p className="error-text" role="alert">
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Save Profile
            </button>
          </div>
        </form>

        <div className="profile-side">
          <section className="info-card">
            <h2>Signed In Account</h2>
            <div className="account-row">
              <span className="profile-avatar" aria-hidden="true">
                {initials(currentUser?.name || profile.fullName) || 'AM'}
              </span>
              <div>
                <strong>{currentUser?.name || profile.fullName}</strong>
                <p className="muted">{currentUser?.email}</p>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm btn-block"
              onClick={handleSignOut}
            >
              Sign Out
            </button>
          </section>

          <section className="info-card">
            <h2>Appearance</h2>
            <p className="muted">
              Choose light or dark mode. Saved in the global Zustand store.
            </p>
            <div className="theme-options">
              <button
                type="button"
                className={`theme-option ${theme === 'light' ? 'active' : ''}`}
                onClick={() => setTheme('light')}
                aria-pressed={theme === 'light'}
              >
                ☀️ Light
              </button>
              <button
                type="button"
                className={`theme-option ${theme === 'dark' ? 'active' : ''}`}
                onClick={() => setTheme('dark')}
                aria-pressed={theme === 'dark'}
              >
                🌙 Dark
              </button>
            </div>
          </section>

          <section className="info-card">
            <div className="card-head-row">
              <h2>Favorite Doctors</h2>
              <span className="count-pill">{favorites.length}</span>
            </div>
            {favoriteDoctors.length > 0 ? (
              <ul className="favorites-list">
                {favoriteDoctors.map((doctor) => (
                  <li key={doctor.id} className="favorite-row">
                    <Link to={`/doctors/${doctor.id}`} className="favorite-link">
                      <img src={doctor.avatar} alt="" width="36" height="36" />
                      <span>
                        <strong>{doctor.name}</strong>
                        <small>{doctor.specialty}</small>
                      </span>
                    </Link>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => toggleFavorite(doctor.id)}
                      aria-label={`Remove ${doctor.name} from favorites`}
                      title="Remove from favorites"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted small-note">
                {favoritesLoading
                  ? 'Loading favorite doctors...'
                  : favorites.length > 0
                    ? 'Could not load favorite doctor details.'
                    : 'No favorite doctors yet. Tap the heart on a doctor card to save it here.'}
              </p>
            )}
            {favorites.length > 0 && (
              <button
                type="button"
                className="btn btn-ghost btn-sm btn-block"
                onClick={() => {
                  clearFavorites();
                  addToast('Favorites cleared.', 'info');
                }}
              >
                Clear all favorites
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default Component;
