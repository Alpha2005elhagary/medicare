import { isFirebaseMode } from '../services/api';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p>
          <strong>MediCare</strong> — simple medical appointment booking.
        </p>
        <p className="muted">
          Backend: {isFirebaseMode ? 'Firebase Firestore (hosted)' : 'json-server (local)'} ·
          React · React Router · Axios · Zustand · React Hook Form
        </p>
      </div>
    </footer>
  );
}
