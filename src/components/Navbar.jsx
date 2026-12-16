import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAppStore } from '../stores/useAppStore';

const links = [
  { to: '/', label: 'Doctors', end: true },
  { to: '/appointments/new', label: 'Book Appointment' },
  { to: '/appointments', label: 'My Appointments', end: true },
  { to: '/profile', label: 'Profile' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const favorites = useAppStore((state) => state.favorites);
  const theme = useAppStore((state) => state.theme);
  const toggleTheme = useAppStore((state) => state.toggleTheme);

  const closeMenu = () => setOpen(false);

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
