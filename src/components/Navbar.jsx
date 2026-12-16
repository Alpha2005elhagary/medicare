import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAppStore } from '../stores/useAppStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useToast } from './ToastProvider';
import { initials } from '../utils/format';

const links = [
  { to: '/', label: 'Doctors', end: true },
  { to: '/appointments/new', label: 'Book Appointment' },
  { to: '/appointments', label: 'My Appointments', end: true },
  { to: '/profile', label: 'Profile' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { addToast } = useToast();

  const favorites = useAppStore((state) => state.favorites);
  const theme = useAppStore((state) => state.theme);
  const toggleTheme = useAppStore((state) => state.toggleTheme);

  const currentUser = useAuthStore((state) => state.currentUser);
  const signOut = useAuthStore((state) => state.signOut);

  const closeMenu = () => setOpen(false);

  const handleSignOut = async () => {
    closeMenu();
    await signOut();
    addToast('Signed out successfully.', 'info');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu} aria-label="MediCare home">
          <span className="brand-mark" aria-hidden="true">
            +
          </span>
          <span>
            Medi<strong>Care</strong>
          </span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav
          className={`nav-links ${open ? 'open' : ''}`}
          aria-label="Main navigation"
        >
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={closeMenu}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {link.label}
              {link.to === '/' && favorites.length > 0 && (
                <span className="nav-badge" title="Favorite doctors">
                  {favorites.length}
                </span>
              )}
            </NavLink>
          ))}

          {currentUser ? (
            <div className="nav-account">
              <span className="nav-avatar" aria-hidden="true">
                {initials(currentUser.name)}
              </span>
              <span className="nav-username" title={currentUser.email}>
                {currentUser.name.split(' ')[0]}
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleSignOut}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <NavLink
              to="/login"
              onClick={closeMenu}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Sign In
            </NavLink>
          )}

          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title="Toggle light / dark mode"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </nav>
      </div>
    </header>
  );
}
