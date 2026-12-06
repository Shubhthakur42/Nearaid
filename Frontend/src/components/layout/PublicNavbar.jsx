import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { PUBLIC_NAV_LINKS } from '../../config/navigation';
import { useAuth } from '../../context/useAuth';
import { Button, Skeleton } from '../ui';
import { BrandMark } from './BrandMark';
import styles from './PublicNavbar.module.css';

export function PublicNavbar() {
  const { user, isInitializing } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const drawerId = useId();

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const dashboardPath = user?.role === 'admin' ? '/admin' : '/dashboard';

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <BrandMark to="/" />

        <nav className={styles.desktopNav} aria-label="Primary">
          <ul className={styles.navList}>
            {PUBLIC_NAV_LINKS.map((item) => (
              <li key={item.href}>
                <a href={item.href} className={styles.navLink}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.desktopActions}>
          {isInitializing ? (
            <Skeleton width="9rem" height="2.5rem" radius="var(--radius-sm)" />
          ) : user ? (
            <Button as={Link} to={dashboardPath} variant="primary" size="sm">
              Open dashboard
            </Button>
          ) : (
            <>
              <Button as={Link} to="/login" variant="ghost" size="sm">
                Log in
              </Button>
              <Button as={Link} to="/register" variant="primary" size="sm">
                Get started
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className={styles.mobileToggle}
          aria-expanded={mobileOpen}
          aria-controls={drawerId}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      {mobileOpen ? (
        <div id={drawerId} className={styles.mobileDrawer}>
          <div className={`container ${styles.mobileDrawerInner}`}>
            <nav aria-label="Mobile navigation">
              <ul className={styles.mobileLinks}>
                {PUBLIC_NAV_LINKS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className={styles.mobileLink}
                      onClick={() => setMobileOpen(false)}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className={styles.mobileActions}>
              {isInitializing ? (
                <Skeleton height="2.75rem" />
              ) : user ? (
                <Button
                  as={Link}
                  to={dashboardPath}
                  variant="primary"
                  fullWidth
                  onClick={() => setMobileOpen(false)}
                >
                  Open dashboard
                </Button>
              ) : (
                <>
                  <Button
                    as={Link}
                    to="/register"
                    variant="primary"
                    fullWidth
                    onClick={() => setMobileOpen(false)}
                  >
                    Get started
                  </Button>
                  <Button
                    as={Link}
                    to="/login"
                    variant="secondary"
                    fullWidth
                    onClick={() => setMobileOpen(false)}
                  >
                    Log in
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
