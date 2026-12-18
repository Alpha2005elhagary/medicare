import { Link } from 'react-router-dom';

export function Component() {
  return (
    <div className="max-w-[1280px] mx-auto px-xl py-3xl">
      <div className="bg-surface border border-outline rounded-lg p-2xl shadow-sm flex flex-col items-center text-center gap-md">
        <span className="font-headline text-display-lg text-on-surface-variant tabular-nums" aria-hidden="true">
          404
        </span>
        <h1 className="font-headline text-headline-lg text-on-surface">Page not found</h1>
        <p className="font-body text-body-md text-on-surface-variant max-w-prose">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="flex flex-wrap justify-center gap-sm mt-md">
          <Link to="/" className="px-lg py-sm rounded-md bg-primary text-on-primary font-body text-label-lg hover:opacity-90 transition-opacity">
            Back to Doctors
          </Link>
          <Link to="/appointments" className="px-lg py-sm rounded-md border border-outline bg-surface text-on-surface font-body text-label-lg hover:bg-surface-container transition-colors">
            My Appointments
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Component;
