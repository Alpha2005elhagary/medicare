export function Spinner({ small = false }) {
  const size = small ? 'w-4 h-4' : 'w-8 h-8';
  return (
    <span
      className={`${size} inline-block rounded-full border-2 border-outline border-t-primary animate-spin`}
      aria-hidden="true"
    />
  );
}

export function PageLoader({ label = 'Loading...' }) {
  return (
    <div className="min-h-[40vh] flex flex-col items-center justify-center gap-md text-on-surface-variant" role="status">
      <Spinner />
      <p className="font-body text-body-md">{label}</p>
    </div>
  );
}

export function ErrorMessage({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div className="bg-surface border border-error/30 rounded-lg p-xl flex flex-col items-center gap-md text-center" role="alert">
      <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-error-container text-on-error-container font-headline text-title-md">!</div>
      <h2 className="font-headline text-headline-sm text-on-surface">{title}</h2>
      {message && <p className="font-body text-body-md text-on-surface-variant max-w-prose">{message}</p>}
      {onRetry && (
        <button type="button" className="px-lg py-sm rounded-md bg-primary text-on-primary font-body text-label-lg hover:opacity-90 transition-opacity" onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon = '🔍', title, message, action }) {
  return (
    <div className="state-card bg-surface border border-outline rounded-lg p-2xl flex flex-col items-center gap-md text-center">
      <div className="text-4xl" aria-hidden="true">{icon}</div>
      <h2 className="font-headline text-headline-sm text-on-surface">{title}</h2>
      {message && <p className="font-body text-body-md text-on-surface-variant max-w-prose">{message}</p>}
      {action}
    </div>
  );
}

export function DoctorCardSkeleton() {
  return (
    <div className="doctor-card skeleton-card bg-surface border border-outline rounded-lg p-xl animate-pulse flex flex-col gap-lg" aria-hidden="true">
      <div className="flex items-center gap-lg">
        <div className="w-16 h-16 rounded-full bg-surface-container" />
        <div className="flex-1 space-y-sm">
          <div className="h-5 bg-surface-container rounded w-2/3" />
          <div className="h-4 bg-surface-container rounded w-1/2" />
        </div>
      </div>
      <div className="h-4 bg-surface-container rounded" />
      <div className="h-4 bg-surface-container rounded w-5/6" />
      <div className="h-10 bg-surface-container rounded" />
    </div>
  );
}

export function AppointmentCardSkeleton() {
  return (
    <div className="appointment-card skeleton-card bg-surface border border-outline rounded-lg p-xl animate-pulse flex flex-col gap-md" aria-hidden="true">
      <div className="h-5 bg-surface-container rounded w-1/2" />
      <div className="h-4 bg-surface-container rounded w-2/3" />
      <div className="h-4 bg-surface-container rounded w-1/3" />
    </div>
  );
}

export function DoctorDetailsSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-2xl animate-pulse" aria-label="Loading doctor profile">
      <div className="lg:col-span-4 bg-surface border border-outline rounded-lg p-xl h-64" />
      <div className="lg:col-span-8 space-y-md">
        <div className="bg-surface border border-outline rounded-lg p-xl h-40" />
        <div className="bg-surface border border-outline rounded-lg p-xl h-32" />
      </div>
    </div>
  );
}
