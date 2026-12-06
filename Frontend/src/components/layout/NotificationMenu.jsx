import { Bell } from 'lucide-react';
import { Badge, Dropdown } from '../ui';
import styles from './TopbarMenus.module.css';

export function NotificationMenu() {
  return (
    <Dropdown
      menuLabel="Notifications"
      trigger={({ toggle, triggerProps }) => (
        <button
          type="button"
          className={styles.iconTrigger}
          onClick={toggle}
          aria-label="Notifications"
          {...triggerProps}
        >
          <Bell size={18} aria-hidden="true" />
        </button>
      )}
    >
      <div className={styles.notifBox}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', inlineSize: '100%', gap: '0.5rem' }}>
          <p className={styles.notifTitle}>Notifications</p>
          <Badge variant="neutral">Coming soon</Badge>
        </div>
        <p className={styles.notifText}>
          There are no live alerts here yet. In-app notification feeds are not supported by the backend yet—check the emergency tracker or nearby feed for live status updates.
        </p>
      </div>
    </Dropdown>
  );
}
