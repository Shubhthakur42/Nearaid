import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { parseApiError } from '../../api/errors';
import { useAuth } from '../../context/useAuth';
import { Button, Input } from '../../components/ui';
import { AuthLayout } from './AuthLayout';
import styles from './AuthForm.module.css';

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  useEffect(() => {
    document.title = 'Create account | NearAid';
  }, []);

  function validate() {
    const nextErrors = {};
    if (!name.trim()) {
      nextErrors.name = 'Enter your full name.';
    }
    if (!email.trim()) {
      nextErrors.email = 'Enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = 'Enter a password.';
    } else if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }
    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      if (clientErrors.name) nameRef.current?.focus();
      else if (clientErrors.email) emailRef.current?.focus();
      else if (clientErrors.password) passwordRef.current?.focus();
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });

      navigate('/login', {
        replace: true,
        state: {
          notice: 'Account created. Log in to continue.',
          email: email.trim(),
        },
      });
    } catch (error) {
      const parsed = parseApiError(error, 'Could not create your account. Please review the form and try again.');
      setFieldErrors(parsed.fieldErrors);
      setFormError(parsed.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout mode="register">
      <div className={styles.header}>
        <h1 className={styles.title}>Create your account</h1>
        <p className={styles.subtitle}>
          Start with one standard account. You can apply to become a responder after logging in.
        </p>
      </div>

      {formError ? (
        <div className={styles.bannerError} role="alert">
          <AlertCircle size={18} aria-hidden="true" style={{ color: 'var(--red)', flexShrink: 0, marginTop: '1px' }} />
          <span>{formError}</span>
        </div>
      ) : null}

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <Input
          ref={nameRef}
          label="Full name"
          type="text"
          name="name"
          autoComplete="name"
          placeholder="Your name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: '' }));
          }}
          error={fieldErrors.name}
          required
        />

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
          label="Phone number"
          optionalLabel="Optional"
          type="tel"
          name="phone"
          autoComplete="tel"
          hint="Shared only with the responder or requester matched to an active emergency."
          placeholder="+91 98765 43210"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            if (fieldErrors.phone) setFieldErrors((prev) => ({ ...prev, phone: '' }));
          }}
          error={fieldErrors.phone}
        />

        <Input
          ref={passwordRef}
          label="Password"
          type="password"
          name="password"
          autoComplete="new-password"
          hint="Must be at least 8 characters."
          placeholder="Create a password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
          }}
          error={fieldErrors.password}
          required
        />

        <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
          Create account
        </Button>
      </form>

      <p className={styles.footerText}>
        Already have an account?{' '}
        <Link to="/login" className={styles.footerLink}>
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
