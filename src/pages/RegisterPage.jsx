import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Spinner } from '../components/Feedback';
import { useToast } from '../components/ToastProvider';
import { useAuthStore } from '../stores/useAuthStore';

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
    <div className="max-w-md mx-auto px-xl py-3xl">
      <div className="bg-surface border border-outline rounded-lg p-xl shadow-sm flex flex-col gap-md">
        <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-teal-soft text-secondary font-body text-label-md self-start">
          Create account
        </span>
        <h1 className="font-headline text-headline-lg text-on-surface">Join MediCare</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Create a simple account to book and manage your medical appointments.
        </p>

        {formError && (
          <div className="form-error bg-error-container text-on-error-container rounded-md px-md py-sm font-body text-body-sm" role="alert">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-md">
          <div className="flex flex-col gap-xs">
            <label htmlFor="register-name" className="font-body text-label-lg text-on-surface">
              Full Name <span className="text-error">*</span>
            </label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              className={`${inputBase} ${errors.fullName ? 'border-error focus:ring-error/30' : ''}`}
              placeholder="e.g. Sara Ahmed"
              {...register('fullName', {
                required: 'Full name is required',
                minLength: { value: 3, message: 'Name must be at least 3 characters' },
              })}
            />
            {errors.fullName && <p className="font-body text-body-sm text-error" role="alert">{errors.fullName.message}</p>}
          </div>

          <div className="flex flex-col gap-xs">
            <label htmlFor="register-email" className="font-body text-label-lg text-on-surface">
              Email <span className="text-error">*</span>
            </label>
            <input
              id="register-email"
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
            <label htmlFor="register-password" className="font-body text-label-lg text-on-surface">
              Password <span className="text-error">*</span>
            </label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              className={`${inputBase} ${errors.password ? 'border-error focus:ring-error/30' : ''}`}
              placeholder="At least 6 characters"
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 6, message: 'Password must be at least 6 characters' },
              })}
            />
            {errors.password && <p className="font-body text-body-sm text-error" role="alert">{errors.password.message}</p>}
          </div>

          <div className="flex flex-col gap-xs">
            <label htmlFor="register-confirm" className="font-body text-label-lg text-on-surface">
              Confirm Password <span className="text-error">*</span>
            </label>
            <input
              id="register-confirm"
              type="password"
              autoComplete="new-password"
              className={`${inputBase} ${errors.confirmPassword ? 'border-error focus:ring-error/30' : ''}`}
              placeholder="Repeat your password"
              {...register('confirmPassword', {
                required: 'Please confirm your password',
                validate: (value) => value === getValues('password') || 'Passwords do not match',
              })}
            />
            {errors.confirmPassword && <p className="font-body text-body-sm text-error" role="alert">{errors.confirmPassword.message}</p>}
          </div>

          <button
            type="submit"
            className="w-full px-lg py-md rounded-md bg-primary text-on-primary font-body text-label-lg hover:opacity-90 transition-opacity disabled:opacity-60"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <span className="inline-flex items-center gap-sm"><Spinner small /> Creating account...</span>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <p className="font-body text-body-sm text-on-surface-variant text-center">
          Already have an account?{' '}
          <Link to="/login" state={{ from: location.state?.from }} className="text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Component;
