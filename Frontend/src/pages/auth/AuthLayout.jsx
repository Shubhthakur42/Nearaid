import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PhoneCall, X } from 'lucide-react';
import { BrandMark } from '../../components/layout/BrandMark';
import { Home } from '../home/Home';
import styles from './AuthLayout.module.css';

export function AuthLayout({ mode = 'login', children }) {
  const navigate = useNavigate();

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        navigate('/');
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [navigate]);

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) {
      navigate('/');
    }
  }

  return (
    <div className={styles.root}>
      <div className={styles.backdropPage} aria-hidden="true" inert={true}>
        <Home isBackground />
      </div>

      <div
        className={styles.overlay}
        onClick={handleBackdropClick}
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'login' ? 'Log in to NearAid' : 'Create a NearAid account'}
      >
        <div className={styles.modalCard}>
          <div className={styles.topBar}>
            <BrandMark to="/" size="sm" />
            <button
              type="button"
              className={styles.closeButton}
              onClick={() => navigate('/')}
              aria-label="Close and return to home"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <nav className={styles.modeSwitch} aria-label="Authentication mode">
            <Link
              to="/login"
              className={`${styles.modeTab} ${mode === 'login' ? styles.modeTabActive : ''}`}
              aria-current={mode === 'login' ? 'page' : undefined}
            >
              Log in
            </Link>
            <Link
              to="/register"
              className={`${styles.modeTab} ${mode === 'register' ? styles.modeTabActive : ''}`}
              aria-current={mode === 'register' ? 'page' : undefined}
            >
              Create account
            </Link>
          </nav>

          {children}

          <p className={styles.trustStrip}>
            <PhoneCall size={13} className={styles.trustIcon} aria-hidden="true" />
            <span>Life-threatening emergency? Call 112 first.</span>
          </p>
        </div>
      </div>
    </div>
  );
}
