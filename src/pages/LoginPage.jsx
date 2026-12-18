import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Spinner } from '../components/Feedback';
import { useToast } from '../components/ToastProvider';
import { DEMO_ACCOUNT, useAuthStore } from '../stores/useAuthStore';

const inputBase = 'w-full rounded-md border border-outline bg-surface px-md py-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary/30';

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
    <div className="max-w-md mx-auto px-xl py-3xl">
      <div className="bg-surface border border-outline rounded-lg p-xl shadow-sm flex flex-col gap-md">
        <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-teal-soft text-secondary font-body text-label-md self-start">
          Welcome back
        </span>
        <h1 className="font-headline text-headline-lg text-on-surface">Sign in to MediCare</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Sign in to book appointments, view your visits, and manage your profile.
        </p>

        {location.state?.from && (
          <div className="bg-primary-soft text-on-primary-container rounded-md px-md py-sm font-body text-body-sm">
            Please sign in to continue to that page.
          </div>
        )}

        {formError && (
          <div className="form-error bg-error-container text-on-error-container rounded-md px-md py-sm font-body text-body-sm" role="alert">
            {formError}
          </div>
        )}

        <button
          type="button"
          className="demo-btn w-full px-md py-md rounded-md border border-outline bg-surface text-on-surface font-body text-label-lg hover:bg-surface-container transition-colors disabled:opacity-60"
          onClick={handleDemo}
          disabled={demoLoading || isSubmitting}
        >
          {demoLoading ? (
            <span className="inline-flex items-center gap-sm"><Spinner small /> Opening demo...</span>
          ) : (
            '⚡ Use Demo Account'
          )}
        </button>
        <p className="font-body text-body-sm text-on-surface-variant text-center">
          Demo account: {DEMO_ACCOUNT.email} / {DEMO_ACCOUNT.password}
        </p>

        <div className="flex items-center gap-md">
          <div className="flex-1 h-px bg-outline" />
          <span className="font-body text-body-sm text-on-surface-variant">or sign in with email</span>
          <div className="flex-1 h-px bg-outline" />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-md">
          <div className="flex flex-col gap-xs">
            <label htmlFor="login-email" className="font-body text-label-lg text-on-surface">
              Email <span className="text-error">*</span>
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              className={`${inputBase} ${errors.email ? 'border-error focus:ring-error/30' : ''}`}
              placeholder="you@example.com"
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
              })}
            />
            {errors.email && <p className="font-body text-body-sm text-error" role="alert">{errors.email.message}</p>}
          </div>

          <div className="flex flex-col gap-xs">
            <label htmlFor="login-password" className="font-body text-label-lg text-on-surface">
              Password <span className="text-error">*</span>
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              className={`${inputBase} ${errors.password ? 'border-error focus:ring-error/30' : ''}`}
              placeholder="Enter your password"
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 6, message: 'Password must be at least 6 characters' },
              })}
            />
            {errors.password && <p className="font-body text-body-sm text-error" role="alert">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            className="w-full px-lg py-md rounded-md bg-primary text-on-primary font-body text-label-lg hover:opacity-90 transition-opacity disabled:opacity-60"
            disabled={isSubmitting || demoLoading}
          >
            {isSubmitting ? (
              <span className="inline-flex items-center gap-sm"><Spinner small /> Signing in...</span>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <p className="font-body text-body-sm text-on-surface-variant text-center">
          New to MediCare?{' '}
          <Link to="/register" state={{ from: location.state?.from }} className="text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Component;
