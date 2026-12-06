import { Link } from 'react-router-dom';
import { useAuth } from '../../../context/useAuth';
import { Button } from '../../../components/ui';
import homeStyles from '../Home.module.css';
import styles from './FinalCtaSection.module.css';

export function FinalCtaSection() {
  const { user } = useAuth();
  const dashboardPath = user?.role === 'admin' ? '/admin' : '/dashboard';

  return (
    <section className={homeStyles.section} aria-labelledby="cta-heading">
      <div className="container">
        <div className={styles.panel}>
          <div className={styles.copy}>
            <h2 id="cta-heading" className={styles.title}>
              Set up your NearAid account in under a minute
            </h2>
            <p className={styles.body}>
              Ask for help right away or apply to become an admin-approved responder in your community.
            </p>
          </div>

          <div className={styles.actions}>
            {user ? (
              <Button as={Link} to={dashboardPath} variant="primary" size="lg">
                Open dashboard
              </Button>
            ) : (
              <>
                <Button as={Link} to="/register" variant="primary" size="lg">
                  Create account
                </Button>
                <Button as={Link} to="/login" variant="secondary" size="lg">
                  Log in
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
