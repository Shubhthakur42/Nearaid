import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { getAdminStats } from '../../api/admin';
import { parseApiError } from '../../api/errors';
import { AppShell } from '../../components/layout/AppShell';
import { Button, Skeleton } from '../../components/ui';
import styles from './Admin.module.css';

export function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    document.title = 'Admin overview | NearAid';
    let active = true;
    const timeoutId = window.setTimeout(() => {
      getAdminStats()
        .then((data) => {
          if (active) setStats(data);
        })
        .catch((error) => {
          if (active) setErrorMessage(parseApiError(error, 'Could not load platform statistics.').message);
        });
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, []);

  const items = stats
    ? [
        ['Total users', stats.totalUsers],
        ['Approved responders', stats.approvedResponders],
        ['Pending applications', stats.pendingApplications],
        ['Open emergencies', stats.openEmergencies],
        ['Resolved emergencies', stats.resolvedEmergencies],
      ]
    : [];

  return (
    <AppShell title="Admin overview">
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>Platform overview</h1>
            <p className={styles.subtitle}>A live summary of users, responder applications, and emergencies.</p>
          </div>
          {stats?.pendingApplications > 0 ? (
            <Button as={Link} to="/admin/applications" variant="primary">
              {stats.pendingApplications} applications waiting <ArrowRight size={16} aria-hidden="true" />
            </Button>
          ) : null}
        </header>

        {errorMessage ? (
          <div className={styles.errorBox} role="alert">
            <AlertCircle size={18} aria-hidden="true" /><span>{errorMessage}</span>
          </div>
        ) : null}

        <section className={styles.statsGrid} aria-label="Platform statistics">
          {!stats
            ? [1, 2, 3, 4, 5].map((item) => (
                <div className={styles.statCard} key={item}>
                  <Skeleton height="1rem" width="70%" />
                  <Skeleton height="2.25rem" width="3.5rem" />
                </div>
              ))
            : items.map(([label, value]) => (
                <div className={styles.statCard} key={label}>
                  <span className={styles.statLabel}>{label}</span>
                  <strong className={styles.statValue}>{value}</strong>
                </div>
              ))}
        </section>
      </div>
    </AppShell>
  );
}
