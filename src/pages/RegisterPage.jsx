import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Spinner } from '../components/Feedback';
import { useToast } from '../components/ToastProvider';
import { useAuthStore } from '../stores/useAuthStore';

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
  const signUp = useAuthStore((state) => state.signUp);

  const [formError, setFormError] = useState('');
  const from = getRedirectTarget(location.state);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (currentUser) {
      navigate(from, { replace: true });
    }
  }, [currentUser, from, navigate]);

  const onSubmit = async (values) => {
    setFormError('');
    try {
      const user = await signUp(values);
      addToast(`Account created. Welcome, ${user.name}!`, 'success');
    } catch (error) {
      setFormError(error.message || 'Could not create the account. Please try again.');
    }
  };

  return (
    <div className="container page-section">
      <div className="auth-wrap">
        <div className="auth-card">
          <span className="eyebrow">Create account</span>
          <h1>Join MediCare</h1>
          <p className="muted">
            Create a simple account to book and manage your medical
            appointments.
          </p>

          {formError && (
            <div className="form-error" role="alert">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="form-group">
              <label htmlFor="register-name">
                Full Name <span className="required">*</span>
              </label>
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                className={`input ${errors.fullName ? 'input-error' : ''}`}
                placeholder="e.g. Sara Ahmed"
                {...register('fullName', {
                  required: 'Full name is required',
                  minLength: {
                    value: 3,
                    message: 'Name must be at least 3 characters',
                  },
                })}
              />
              {errors.fullName && (
                <p className="error-text" role="alert">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div className="form-group auth-field">
              <label htmlFor="register-email">
                Email <span className="required">*</span>
              </label>
              <input
                id="register-email"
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
              <label htmlFor="register-password">
                Password <span className="required">*</span>
              </label>
              <input
                id="register-password"
                type="password"
                autoComplete="new-password"
                className={`input ${errors.password ? 'input-error' : ''}`}
                placeholder="At least 6 characters"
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

            <div className="form-group auth-field">
              <label htmlFor="register-confirm">
                Confirm Password <span className="required">*</span>
              </label>
              <input
                id="register-confirm"
                type="password"
                autoComplete="new-password"
                className={`input ${errors.confirmPassword ? 'input-error' : ''}`}
                placeholder="Repeat your password"
                {...register('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: (value) =>
                    value === getValues('password') || 'Passwords do not match',
                })}
              />
              {errors.confirmPassword && (
                <p className="error-text" role="alert">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-block"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Spinner small /> Creating account...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?{' '}
            <Link to="/login" state={{ from: location.state?.from }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Component;
