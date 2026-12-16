import { Link } from 'react-router-dom';

export function Component() {
  return (
    <div className="container page-section">
      <div className="notfound">
        <span className="notfound-code" aria-hidden="true">
          404
        </span>
        <h1>Page not found</h1>
        <p className="muted">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="notfound-actions">
          <Link to="/" className="btn btn-primary">
            Back to Doctors
          </Link>
          <Link to="/appointments" className="btn btn-outline">
            My Appointments
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Component;
