import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { PublicLayout } from '../components/layout/PublicLayout';
import { Button } from '../components/ui';
import styles from './NotFound.module.css';

export function NotFound() {
  const { user } = useAuth();
  const dashboardPath = user?.role === 'admin' ? '/admin' : '/dashboard';

  useEffect(() => {
    document.title = 'Page not found | NearAid';
  }, []);

  return (
    <PublicLayout>
      <div className={`container ${styles.wrap}`}>
        <div className={styles.card}>
          <span className={styles.code}>404</span>
          <h1 className={styles.title}>Page not found</h1>
          <p className={styles.body}>
            The page you requested does not exist or may have moved. You can return to the home page{user ? ' or open your dashboard' : ''}.
          </p>
          <div className={styles.actions}>
            <Button as={Link} to="/" variant="primary">
              Go to home
            </Button>
            {user ? (
              <Button as={Link} to={dashboardPath} variant="secondary">
                Open dashboard
              </Button>
            ) : (
              <Button as={Link} to="/login" variant="secondary">
                Log in
              </Button>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
