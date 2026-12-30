import { Link } from 'react-router-dom';
import { AlertTriangle, Menu } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { Button } from '../ui';
import { NotificationMenu } from './NotificationMenu';
import { UserMenu } from './UserMenu';
import { SosFlow } from '../sos/SosFlow';
import styles from './Topbar.module.css';

export function Topbar({ title, onOpenSidebar }) {
  const { user } = useAuth();

  return (
    <header className={styles.topbar}>
      <div className={styles.left}>
        <button
          type="button"
          className={styles.menuBtn}
          onClick={onOpenSidebar}
          aria-label="Open navigation sidebar"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <span className={styles.pageTitle}>{title}</span>
      </div>

      <div className={styles.right}>
        {user?.role === 'user' ? (
          <>
            {import.meta.env.VITE_SOS_ENABLED === 'true' ? <SosFlow compact /> : null}
            <Button
              as={Link}
              to="/emergency/new"
              variant="emergency"
              size="sm"
              aria-label="Report emergency"
            >
              <AlertTriangle
                size={15}
                aria-hidden="true"
                style={{ display: 'inline', verticalAlign: 'text-bottom' }}
              />
              <span className={styles.reportBtnLabel} style={{ marginInlineStart: '0.35rem' }}>
                Report emergency
              </span>
            </Button>
          </>
        ) : null}

        <NotificationMenu />
        <UserMenu />
      </div>
    </header>
  );
}
