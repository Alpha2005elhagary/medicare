export function Spinner({ small = false }) {
  return <span className={`spinner ${small ? 'spinner-sm' : ''}`} aria-hidden="true" />;
}

export function PageLoader({ label = 'Loading...' }) {
  return (
    <div className="page-loader" role="status">
      <Spinner />
      <p>{label}</p>
    </div>
  );
}

export function ErrorMessage({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div className="state-card state-error" role="alert">
      <div className="state-icon" aria-hidden="true">
        !
      </div>
      <h2 className="state-title">{title}</h2>
      {message && <p className="state-text">{message}</p>}
      {onRetry && (
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon = '🔍', title, message, action }) {
  return (
    <div className="state-card">
      <div className="state-icon" aria-hidden="true">
        {icon}
      </div>
      <h2 className="state-title">{title}</h2>
      {message && <p className="state-text">{message}</p>}
      {action}
    </div>
  );
}

export function DoctorCardSkeleton() {
  return (
    <div className="doctor-card skeleton-card" aria-hidden="true">
      <div className="skeleton sk-avatar" />
      <div className="skeleton sk-chip" />
      <div className="skeleton sk-line sk-line-lg" />
      <div className="skeleton sk-line sk-line-sm" />
      <div className="skeleton sk-line" />
      <div className="skeleton sk-line sk-line-md" />
      <div className="skeleton sk-line sk-line-btn" />
    </div>
  );
}

export function AppointmentCardSkeleton() {
  return (
    <div className="appointment-card skeleton-card" aria-hidden="true">
      <div className="skeleton sk-avatar-sm" />
      <div className="skeleton sk-line sk-line-md" />
      <div className="skeleton sk-line sk-line-sm" />
      <div className="skeleton sk-line" />
      <div className="skeleton sk-line sk-line-btn" />
    </div>
  );
}

export function DoctorDetailsSkeleton() {
  return (
    <div className="details-layout" aria-label="Loading doctor profile">
      <div className="profile-card skeleton-card" aria-hidden="true">
        <div className="skeleton sk-details-avatar" />
        <div className="skeleton sk-line sk-line-sm" />
        <div className="skeleton sk-line sk-line-md" />
        <div className="skeleton sk-line" />
        <div className="skeleton sk-line sk-line-btn" />
      </div>
      <div className="details-main">
        <div className="info-card skeleton-card" aria-hidden="true">
          <div className="skeleton sk-line sk-line-lg" />
          <div className="skeleton sk-line" />
          <div className="skeleton sk-line" />
          <div className="skeleton sk-line sk-line-md" />
        </div>
        <div className="info-card skeleton-card" aria-hidden="true">
          <div className="skeleton sk-line sk-line-md" />
          <div className="skeleton sk-line sk-line-sm" />
        </div>
      </div>
    </div>
  );
}
