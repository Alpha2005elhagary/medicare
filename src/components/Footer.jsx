import { isFirebaseMode } from '../services/firebase';

export default function Footer() {
  return (
    <footer className="border-t border-outline bg-surface">
      <div className="max-w-[1280px] mx-auto px-xl py-xl flex flex-col sm:flex-row items-center justify-between gap-md text-body-sm text-on-surface-variant">
        <p className="font-headline text-title-md text-on-surface">
          <span className="text-primary">MediCare</span> — simple medical appointment booking.
        </p>
        <p>
          Backend: {isFirebaseMode ? 'Firebase (Auth + Firestore)' : 'ASP.NET Core .NET API'} · React · React Router · Axios · Zustand · React Hook Form
        </p>
      </div>
    </footer>
  );
}
