import { useEffect } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { PageLoader } from './Feedback';
import { useAuthStore } from '../stores/useAuthStore';

const SIGN_OUT_REDIRECT_WINDOW_MS = 1500;

function SignOutRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate('/', { replace: true });
  }, [navigate]);

  return null;
}

export default function ProtectedRoute() {
  const currentUser = useAuthStore((state) => state.currentUser);
  const authReady = useAuthStore((state) => state.authReady);
  const signOutAt = useAuthStore((state) => state.signOutAt);
  const location = useLocation();

  if (!authReady) {
    return <PageLoader label="Checking your session..." />;
  }

  if (!currentUser) {
    const justSignedOut =
      signOutAt > 0 && Date.now() - signOutAt < SIGN_OUT_REDIRECT_WINDOW_MS;
    if (justSignedOut) {
      return <SignOutRedirect />;
    }
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  return <Outlet />;
}
