import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAppStore } from '../stores/useAppStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useToast } from './ToastProvider';
import { initials } from '../utils/format';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/appointments/new', label: 'Find Doctors' },
  { to: '/appointments', label: 'My Appointments', end: true },
  { to: '/profile', label: 'Profile' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { addToast } = useToast();

  const favorites = useAppStore((state) => state.favorites);
  const theme = useAppStore((state) => state.theme);
  const toggleTheme = useAppStore((state) => state.toggleTheme);

  const avatar = useAppStore((state) => state.profile.avatar);
  const currentUser = useAuthStore((state) => state.currentUser);
  const signOut = useAuthStore((state) => state.signOut);

  const closeMenu = () => setOpen(false);

  const handleSignOut = async () => {
    closeMenu();
    await signOut();
    addToast('Signed out successfully.', 'info');
  };

  const navLinkClass = ({ isActive }) =>
    `nav-link px-md py-sm rounded-sm font-body text-label-lg transition-colors duration-150 ${
      isActive
        ? 'bg-primary-soft text-primary'
        : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-surface border-b border-outline">
      <div className="max-w-[1280px] mx-auto px-xl h-16 flex items-center justify-between gap-lg">
        <div className="flex items-center gap-2xl">
          <Link to="/" className="flex items-center gap-sm text-on-surface hover:opacity-90 transition-opacity" onClick={closeMenu} aria-label="MediCare home">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-primary text-on-primary">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">medical_services</span>
            </span>
            <span className="font-headline text-headline-sm text-on-surface">MediCare</span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-xs">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} onClick={closeMenu} className={navLinkClass}>
                {link.label}
                {link.to === '/' && favorites.length > 0 && (
                  <span className="ml-xs inline-flex items-center justify-center min-w-4 h-4 px-xs rounded-full bg-primary text-on-primary text-label-md tabular-nums">
                    {favorites.length}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-md">
          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline bg-surface text-on-surface hover:bg-surface-container transition-colors"
            aria-label="Toggle navigation menu"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">menu</span>
          </button>

          <button
            type="button"
            className="hidden md:inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline bg-surface text-on-surface hover:bg-surface-container transition-colors"
            aria-label="Toggle theme"
            onClick={toggleTheme}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          {currentUser ? (
            <div className="nav-account flex items-center gap-sm pl-xs pr-md py-xs rounded-full border border-outline bg-surface hover:bg-surface-container-low transition-colors">
              <span className="nav-avatar inline-flex items-center justify-center w-8 h-8 rounded-full overflow-hidden bg-primary-soft text-primary font-headline text-title-md">
                {avatar ? (
                  <img src={avatar} alt={`${currentUser.name} profile photo`} className="w-full h-full object-cover" />
                ) : (
                  initials(currentUser.name)
                )}
              </span>
              <span className="hidden sm:inline font-body text-label-lg text-on-surface">{currentUser.name.split(' ')[0]}</span>
              <button
                type="button"
                className="hidden sm:inline-flex items-center gap-xs px-md py-xs rounded-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors font-body text-label-lg"
                onClick={handleSignOut}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
                Sign Out
              </button>
            </div>
          ) : (
            <Link to="/login" className="nav-link inline-flex items-center gap-xs px-md py-sm rounded-sm bg-primary text-on-primary font-body text-label-lg hover:opacity-90 transition-opacity" onClick={closeMenu}>
              Sign In
            </Link>
          )}
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-outline bg-surface">
          <nav className="max-w-[1280px] mx-auto px-xl py-md flex flex-col gap-xs" aria-label="Mobile navigation">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} onClick={closeMenu} className={navLinkClass}>
                {link.label}
              </NavLink>
            ))}
            <button
              type="button"
              className="flex items-center gap-sm px-md py-sm rounded-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low font-body text-label-lg transition-colors"
              onClick={() => { toggleTheme(); closeMenu(); }}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{theme === 'dark' ? 'light_mode' : 'dark_mode'}</span>
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
            {currentUser && (
              <button
                type="button"
                className="flex items-center gap-sm px-md py-sm rounded-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low font-body text-label-lg transition-colors"
                onClick={handleSignOut}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
                Sign Out
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
