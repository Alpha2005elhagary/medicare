import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Spinner } from '../components/Feedback';
import { useToast } from '../components/ToastProvider';
import { DEMO_ACCOUNT, useAuthStore } from '../stores/useAuthStore';

function getRedirectTarget(state) {
  const from = state?.from;
  if (
    typeof from === 'string' &&
    from.startsWith('/') &&
    !from.startsWith('/login') &&
    !from.startsWith('/register')
  ) {
    return from;
  }
  return '/';
}

export function Component() {
  const navigate = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();

  const currentUser = useAuthStore((state) => state.currentUser);
  const signIn = useAuthStore((state) => state.signIn);
  const signInDemo = useAuthStore((state) => state.signInDemo);

  const [formError, setFormError] = useState('');
  const [demoLoading, setDemoLoading] = useState(false);

  const from = getRedirectTarget(location.state);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: '', password: '' } });

  useEffect(() => {
    if (currentUser) {
      navigate(from, { replace: true });
    }
  }, [currentUser, from, navigate]);

  const onSubmit = async (values) => {
    setFormError('');
    try {
      const user = await signIn(values);
      addToast(`Welcome back, ${user.name}!`, 'success');
    } catch (error) {
      setFormError(error.message || 'Could not sign in. Please try again.');
    }
  };

  const handleDemo = async () => {
    setFormError('');
    setDemoLoading(true);
    try {
      const user = await signInDemo();
      addToast(`Signed in with the demo account as ${user.name}.`, 'info');
    } catch {
      setFormError('Could not open the demo account. Please try again.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="container page-section">
      <div className="auth-wrap">
        <div className="auth-card">
          <span className="eyebrow">Welcome back</span>
          <h1>Sign in to MediCare</h1>
          <p className="muted">
            Sign in to book appointments, view your visits, and manage your
            profile.
          </p>

          {location.state?.from && (
            <div className="info-banner">
              Please sign in to continue to that page.
            </div>
          )}

          {formError && (
            <div className="form-error" role="alert">
              {formError}
            </div>
          )}

          <button
            type="button"
            className="btn btn-outline btn-block demo-btn"
            onClick={handleDemo}
            disabled={demoLoading || isSubmitting}
          >
            {demoLoading ? (
              <>
                <Spinner small /> Opening demo...
              </>
            ) : (
              '⚡ Use Demo Account'
            )}
          </button>
          <p className="hint demo-hint">
            Demo account: {DEMO_ACCOUNT.email} / {DEMO_ACCOUNT.password}
          </p>

          <div className="divider">
            <span>or sign in with email</span>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="form-group">
              <label htmlFor="login-email">
                Email <span className="required">*</span>
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                className={`input ${errors.email ? 'input-error' : ''}`}
                placeholder="you@example.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Enter a valid email address',
                  },
                })}
              />
              {errors.email && (
                <p className="error-text" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="form-group auth-field">
              <label htmlFor="login-password">
                Password <span className="required">*</span>
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                className={`input ${errors.password ? 'input-error' : ''}`}
                placeholder="Enter your password"
                {...register('password', {
                  required: 'Password is required',
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters',
                  },
                })}
              />
              {errors.password && (
                <p className="error-text" role="alert">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-block"
              disabled={isSubmitting || demoLoading}
            >
              {isSubmitting ? (
                <>
                  <Spinner small /> Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <p className="auth-switch">
            New to MediCare?{' '}
            <Link to="/register" state={{ from: location.state?.from }}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Component;
