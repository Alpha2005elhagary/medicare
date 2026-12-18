import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useToast } from '../components/ToastProvider';
import { fetchDoctors } from '../services/api';
import { useAppStore } from '../stores/useAppStore';
import { useAuthStore } from '../stores/useAuthStore';
import { initials } from '../utils/format';

const AVATAR_SIZE = 256;

/** Reads an image file and returns a square, resized JPEG data URL. */
function fileToAvatar(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please choose an image file.'));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error('Image must be 8 MB or smaller.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the image.'));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('Could not read the image.'));
      image.onload = () => {
        try {
          const side = Math.min(image.width, image.height);
          const canvas = document.createElement('canvas');
          canvas.width = AVATAR_SIZE;
          canvas.height = AVATAR_SIZE;
          const context = canvas.getContext('2d');
          context.fillStyle = '#ffffff';
          context.fillRect(0, 0, AVATAR_SIZE, AVATAR_SIZE);
          context.drawImage(
            image,
            (image.width - side) / 2,
            (image.height - side) / 2,
            side,
            side,
            0,
            0,
            AVATAR_SIZE,
            AVATAR_SIZE
          );
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        } catch {
          reject(new Error('Could not process the image.'));
        }
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

const inputBase = 'w-full rounded-md border border-outline bg-surface px-md py-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary/30';

export function Component() {
  const profile = useAppStore((state) => state.profile);
  const updateProfile = useAppStore((state) => state.updateProfile);
  const favorites = useAppStore((state) => state.favorites);
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);
  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const { addToast } = useToast();
  const currentUser = useAuthStore((state) => state.currentUser);
  const signOut = useAuthStore((state) => state.signOut);

  const [favoriteDoctors, setFavoriteDoctors] = useState([]);
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const photoInputRef = useRef(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    defaultValues: {
      fullName: profile.fullName || '',
      email: profile.email || '',
      phone: profile.phone || '',
    },
  });

  useEffect(() => {
    reset({
      fullName: profile.fullName || '',
      email: profile.email || '',
      phone: profile.phone || '',
    });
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

  const onSubmit = (data) => {
    updateProfile({
      fullName: data.fullName.trim(),
      email: data.email.trim(),
      phone: data.phone.trim(),
    });
    addToast('Profile saved successfully.', 'success');
  };

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setPhotoBusy(true);
    try {
      const avatar = await fileToAvatar(file);
      updateProfile({ avatar });
      addToast('Profile photo updated.', 'success');
    } catch (error) {
      addToast(error.message || 'Could not update the photo.', 'error');
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleRemovePhoto = () => {
    updateProfile({ avatar: '' });
    addToast('Profile photo removed.', 'info');
  };

  const handleSignOut = async () => {
    await signOut();
    addToast('Signed out successfully.', 'info');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-xl py-3xl">
      <div className="mb-xl">
        <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-teal-soft text-secondary font-body text-label-md mb-md">
          Profile & Settings
        </span>
        <h1 className="font-headline text-headline-lg text-on-surface">Your account</h1>
        <p className="font-body text-body-md text-on-surface-variant mt-xs max-w-prose">
          Update your contact details, manage favorite doctors, and choose your theme.
        </p>
      </div>

      <div className="profile-layout grid grid-cols-1 lg:grid-cols-12 gap-2xl items-start">
        <div className="lg:col-span-4 flex flex-col gap-xl">
          <div className="bg-surface border border-outline rounded-lg p-xl shadow-sm flex flex-col items-center text-center gap-md">
            <span className="profile-avatar inline-flex items-center justify-center w-24 h-24 rounded-full overflow-hidden bg-primary-soft text-primary font-headline text-display-lg-mobile">
              {profile.avatar ? (
                <img src={profile.avatar} alt="Profile photo" className="w-full h-full object-cover" />
              ) : (
                initials(profile.fullName) || 'AM'
              )}
            </span>
            <div className="photo-actions flex flex-wrap justify-center gap-sm">
              <input
                ref={photoInputRef}
                id="profile-photo-input"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoChange}
              />
              <button
                type="button"
                className="px-md py-sm rounded-md border border-outline bg-surface text-on-surface font-body text-label-lg hover:bg-surface-container transition-colors"
                disabled={photoBusy}
                onClick={() => photoInputRef.current?.click()}
              >
                {photoBusy ? 'Saving...' : profile.avatar ? 'Change Photo' : 'Add Photo'}
              </button>
              {profile.avatar && (
                <button
                  type="button"
                  className="px-md py-sm rounded-md bg-error-container text-on-error-container font-body text-label-lg hover:opacity-90 transition-opacity"
                  onClick={handleRemovePhoto}
                >
                  Remove
                </button>
              )}
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">Square JPEG, max 8 MB. Stored in your profile.</p>
          </div>

          <div className="bg-surface border border-outline rounded-lg p-xl shadow-sm flex flex-col gap-md">
            <h2 className="font-headline text-headline-sm text-on-surface">Signed In Account</h2>
            <div className="account-row flex items-center gap-md">
              <span className="profile-avatar inline-flex items-center justify-center w-12 h-12 rounded-full overflow-hidden bg-primary-soft text-primary font-headline text-title-md">
                {profile.avatar ? (
                  <img src={profile.avatar} alt={`${currentUser?.name || profile.fullName} profile photo`} className="w-full h-full object-cover" />
                ) : (
                  initials(currentUser?.name || profile.fullName) || 'AM'
                )}
              </span>
              <div>
                <strong className="font-body text-body-md text-on-surface block">{currentUser?.name || profile.fullName}</strong>
                <span className="font-body text-body-sm text-on-surface-variant">{currentUser?.email || profile.email}</span>
              </div>
            </div>
            <button
              type="button"
              className="w-full px-md py-sm rounded-md border border-outline bg-surface text-on-surface font-body text-label-lg hover:bg-surface-container transition-colors"
              onClick={handleSignOut}
            >
              Sign Out
            </button>
          </div>

          <div className="bg-surface border border-outline rounded-lg p-xl shadow-sm flex flex-col gap-md">
            <h2 className="font-headline text-headline-sm text-on-surface">Appearance</h2>
            <p className="font-body text-body-md text-on-surface-variant">Choose light or dark mode. Saved in the global Zustand store.</p>
            <div className="flex gap-sm">
              <button
                type="button"
                className={`flex-1 px-md py-sm rounded-md font-body text-label-lg transition-colors ${
                  theme === 'light' ? 'bg-primary text-on-primary' : 'border border-outline bg-surface text-on-surface hover:bg-surface-container'
                }`}
                onClick={() => setTheme('light')}
                aria-pressed={theme === 'light'}
              >
                ☀️ Light
              </button>
              <button
                type="button"
                className={`flex-1 px-md py-sm rounded-md font-body text-label-lg transition-colors ${
                  theme === 'dark' ? 'bg-primary text-on-primary' : 'border border-outline bg-surface text-on-surface hover:bg-surface-container'
                }`}
                onClick={() => setTheme('dark')}
                aria-pressed={theme === 'dark'}
              >
                🌙 Dark
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 flex flex-col gap-xl">
          <form className="bg-surface border border-outline rounded-lg p-xl shadow-sm flex flex-col gap-lg" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="profile-form-head flex items-center gap-lg mb-md">
              <span className="profile-avatar inline-flex items-center justify-center w-12 h-12 rounded-full overflow-hidden bg-primary-soft text-primary font-headline text-title-md">
                {profile.avatar ? (
                  <img src={profile.avatar} alt="Profile photo" className="w-full h-full object-cover" />
                ) : (
                  initials(profile.fullName) || 'AM'
                )}
              </span>
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface">Patient Profile</h2>
                <p className="font-body text-body-sm text-on-surface-variant">Update your contact details.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
              <div className="md:col-span-2 flex flex-col gap-xs">
                <label htmlFor="fullName" className="font-body text-label-lg text-on-surface">Full Name</label>
                <input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  className={`${inputBase} ${errors.fullName ? 'border-error focus:ring-error/30' : ''}`}
                  {...register('fullName', {
                    required: 'Full name is required',
                    minLength: { value: 3, message: 'Name must be at least 3 characters' },
                  })}
                />
                {errors.fullName && <p className="font-body text-body-sm text-error" role="alert">{errors.fullName.message}</p>}
              </div>

              <div className="flex flex-col gap-xs">
                <label htmlFor="email" className="font-body text-label-lg text-on-surface">Email</label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  className={`${inputBase} ${errors.email ? 'border-error focus:ring-error/30' : ''}`}
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
                  })}
                />
                {errors.email && <p className="font-body text-body-sm text-error" role="alert">{errors.email.message}</p>}
              </div>

              <div className="flex flex-col gap-xs">
                <label htmlFor="profile-phone" className="font-body text-label-lg text-on-surface">Phone</label>
                <input
                  id="profile-phone"
                  type="tel"
                  autoComplete="tel"
                  className={`${inputBase} ${errors.phone ? 'border-error focus:ring-error/30' : ''}`}
                  {...register('phone', {
                    required: 'Phone is required',
                    pattern: { value: /^[0-9+\-\s()]{7,18}$/, message: 'Enter a valid phone number' },
                  })}
                />
                {errors.phone && <p className="font-body text-body-sm text-error" role="alert">{errors.phone.message}</p>}
              </div>
            </div>

            <div className="form-actions flex items-center gap-md pt-md">
              <button type="submit" className="px-lg py-md rounded-md bg-primary text-on-primary font-body text-label-lg hover:opacity-90 transition-opacity" disabled={isSubmitting || !isDirty}>
                Save Profile
              </button>
              {isDirty && <span className="font-body text-body-sm text-on-surface-variant">You have unsaved changes.</span>}
            </div>
          </form>

          <div className="bg-surface border border-outline rounded-lg p-xl shadow-sm">
            <div className="flex items-center justify-between mb-md">
              <h2 className="font-headline text-headline-sm text-on-surface">Favorite Doctors</h2>
              <span className="inline-flex items-center justify-center min-w-6 h-6 px-sm rounded-full bg-primary-soft text-primary font-body text-label-md tabular-nums">
                {favorites.length}
              </span>
            </div>
            {favoritesLoading ? (
              <p className="font-body text-body-md text-on-surface-variant">Loading favorite doctors...</p>
            ) : favoriteDoctors.length === 0 ? (
              <p className="font-body text-body-md text-on-surface-variant">
                {favorites.length > 0 ? 'Could not load favorite doctor details.' : 'No favorite doctors yet.'}
              </p>
            ) : (
              <ul className="flex flex-col gap-sm">
                {favoriteDoctors.map((doctor) => (
                  <li key={doctor.id} className="flex items-center justify-between gap-md">
                    <Link to={`/doctors/${doctor.id}`} className="flex items-center gap-md hover:opacity-90 transition-opacity">
                      <img src={doctor.avatar} alt="" className="w-9 h-9 rounded-full object-cover border border-outline" width="36" height="36" />
                      <span>
                        <strong className="font-body text-body-md text-on-surface block">{doctor.name}</strong>
                        <small className="font-body text-body-sm text-on-surface-variant">{doctor.specialty}</small>
                      </span>
                    </Link>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center w-8 h-8 rounded-full text-on-surface-variant hover:bg-surface-container transition-colors"
                      onClick={() => toggleFavorite(doctor.id)}
                      aria-label={`Remove ${doctor.name} from favorites`}
                      title="Remove from favorites"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Component;
