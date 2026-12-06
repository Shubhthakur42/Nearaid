import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { parseApiError } from '../../api/errors';
import { useAuth } from '../../context/useAuth';
import { useToast } from '../../context/useToast';
import { Button, Input } from '../../components/ui';
import { AuthLayout } from './AuthLayout';
import styles from './AuthForm.module.css';

export function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const notice = location.state?.notice || '';
  const [email, setEmail] = useState(location.state?.email || '');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  useEffect(() => {
    document.title = 'Log in | NearAid';
  }, []);

  function validate() {
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Enter your password.';
    }

    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      if (clientErrors.email) emailRef.current?.focus();
      else if (clientErrors.password) passwordRef.current?.focus();
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const loggedInUser = await login({ email: email.trim(), password });
      toast.success(`Signed in as ${loggedInUser.name}`);

      const defaultDest = loggedInUser.role === 'admin' ? '/admin' : '/dashboard';
      const requestedFrom = location.state?.from?.pathname;
      const canUseFrom =
        requestedFrom &&
        ((loggedInUser.role === 'admin' && requestedFrom.startsWith('/admin')) ||
          (loggedInUser.role === 'user' && !requestedFrom.startsWith('/admin')));

      navigate(canUseFrom ? requestedFrom : defaultDest, { replace: true });
    } catch (error) {
      const parsed = parseApiError(error, 'Could not sign in. Check your credentials and try again.');
      setFieldErrors(parsed.fieldErrors);
      setFormError(parsed.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout mode="login">
      <div className={styles.header}>
        <h1 className={styles.title}>Welcome back</h1>
        <p className={styles.subtitle}>
          Log in to report an emergency or respond to nearby requests.
        </p>
      </div>

      {notice ? (
        <div className={styles.bannerNotice} role="status">
          <CheckCircle2 size={18} aria-hidden="true" style={{ color: 'var(--green)', flexShrink: 0, marginTop: '1px' }} />
          <span>{notice}</span>
        </div>
      ) : null}

      {formError ? (
        <div className={styles.bannerError} role="alert">
          <AlertCircle size={18} aria-hidden="true" style={{ color: 'var(--red)', flexShrink: 0, marginTop: '1px' }} />
          <span>{formError}</span>
        </div>
      ) : null}

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <Input
          ref={emailRef}
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
          }}
          error={fieldErrors.email}
          required
        />

        <Input
          ref={passwordRef}
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
          }}
          error={fieldErrors.password}
          required
        />

        <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
          Log in
        </Button>
      </form>

      <p className={styles.footerText}>
        Need an account?{' '}
        <Link to="/register" className={styles.footerLink}>
          Create account
        </Link>
      </p>
    </AuthLayout>
  );
}
