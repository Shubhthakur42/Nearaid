import { Link } from 'react-router-dom';
import { ChevronDown, Globe, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { getResponderStatusMeta } from '../../utils/status';
import { Avatar, Badge, Dropdown } from '../ui';
import styles from './TopbarMenus.module.css';

export function UserMenu() {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'admin';
  const responderMeta = getResponderStatusMeta(user?.responderStatus);

  return (
    <Dropdown
      menuLabel="Account menu"
      trigger={({ toggle, triggerProps }) => (
        <button
          type="button"
          className={styles.userTrigger}
          onClick={toggle}
          aria-label={`Account menu for ${user?.name || 'user'}`}
          {...triggerProps}
        >
          <Avatar name={user?.name} size="sm" />
          <span className={styles.userTriggerName}>{user?.name}</span>
          <ChevronDown size={15} className={styles.userTriggerChevron} aria-hidden="true" />
        </button>
      )}
    >
      {({ close }) => (
        <div>
          <div className={styles.menuHeader}>
            <div>
              <p className={styles.menuUserName}>{user?.name}</p>
              <p className={styles.menuUserEmail}>{user?.email}</p>
            </div>
            <div>
              <Badge variant={isAdmin ? 'sky' : responderMeta.variant} dot>
                {isAdmin ? 'Administrator' : responderMeta.label}
              </Badge>
            </div>
          </div>

          <div className={styles.menuList}>
            <Link
              to="/"
              role="menuitem"
              className={styles.menuItem}
              onClick={close}
            >
              <span className={styles.menuItemLeft}>
                <Globe size={15} aria-hidden="true" />
                <span>Public website</span>
              </span>
            </Link>

            {import.meta.env.VITE_SOS_ENABLED === 'true' && !isAdmin ? (
              <Link
                to="/settings/emergency-contacts"
                role="menuitem"
                className={styles.menuItem}
                onClick={close}
              >
                <span className={styles.menuItemLeft}>
                  <Settings size={15} aria-hidden="true" />
                  <span>Emergency contacts</span>
                </span>
              </Link>
            ) : (
              <div
                role="menuitem"
                aria-disabled="true"
                className={`${styles.menuItem} ${styles.menuItemMuted}`}
              >
                <span className={styles.menuItemLeft}>
                  <Settings size={15} aria-hidden="true" />
                  <span>Account settings</span>
                </span>
                <span className={styles.soonTag}>Coming soon</span>
              </div>
            )}
          </div>

          <div className={styles.menuDivider} role="separator" />

          <button
            type="button"
            role="menuitem"
            className={`${styles.menuItem} ${styles.logoutItem}`}
            onClick={() => {
              close();
              logout();
            }}
          >
            <span className={styles.menuItemLeft}>
              <LogOut size={15} aria-hidden="true" />
              <span>Log out</span>
            </span>
          </button>
        </div>
      )}
    </Dropdown>
  );
}
