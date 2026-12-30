import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ClipboardList,
  HeartHandshake,
  LayoutDashboard,
  PhoneCall,
  Radar,
  ShieldCheck,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { ADMIN_NAVIGATION, USER_NAVIGATION } from '../../config/navigation';
import { useAuth } from '../../context/useAuth';
import { cn } from '../../utils/cn';
import { getResponderStatusMeta } from '../../utils/status';
import { Badge } from '../ui';
import { BrandMark } from './BrandMark';
import styles from './Sidebar.module.css';

const ICONS = {
  Activity,
  AlertTriangle,
  ClipboardList,
  HeartHandshake,
  LayoutDashboard,
  Radar,
  ShieldCheck,
  Settings,
  UserCheck,
  Users,
};

function isItemActive(item, location) {
  const [itemPath, itemQuery] = item.to.split('?');
  if (location.pathname !== itemPath) return false;

  if (itemPath === '/dashboard') {
    const params = new URLSearchParams(location.search);
    const mode = params.get('mode');
    if (itemQuery === 'mode=help') return mode === 'help';
    return mode !== 'help';
  }

  return true;
}

function getResponderCardCopy(status) {
  switch (status) {
    case 'approved':
      return {
        note: 'You can view nearby open emergencies and claim requests.',
        ctaLabel: 'Open nearby requests',
        ctaTo: '/nearby',
      };
    case 'pending':
      return {
        note: 'Your responder application is in the admin review queue.',
        ctaLabel: 'View application',
        ctaTo: '/dashboard?mode=help',
      };
    case 'rejected':
      return {
        note: 'Your previous application was not approved. You can apply again.',
        ctaLabel: 'Re-apply to help',
        ctaTo: '/dashboard?mode=help',
      };
    default:
      return {
        note: 'You can ask for help anytime. Apply to unlock responder alerts.',
        ctaLabel: 'Apply to be a responder',
        ctaTo: '/dashboard?mode=help',
      };
  }
}

export function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const location = useLocation();
  const groups = user?.role === 'admin' ? ADMIN_NAVIGATION : USER_NAVIGATION;
  const responderMeta = getResponderStatusMeta(user?.responderStatus);
  const responderCard = getResponderCardCopy(user?.responderStatus);

  useEffect(() => {
    onClose?.();
  }, [location.pathname, location.search, onClose]);

  useEffect(() => {
    if (!open) return undefined;
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose?.();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  return (
    <>
      {open ? (
        <div className={styles.backdrop} aria-hidden="true" onClick={onClose} />
      ) : null}

      <aside
        className={cn(styles.sidebar, open && styles.sidebarOpen)}
        aria-label="Sidebar navigation"
      >
        <div className={styles.header}>
          <BrandMark to={user?.role === 'admin' ? '/admin' : '/dashboard'} size="sm" />
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close navigation sidebar"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav className={styles.nav} aria-label="App navigation">
          {groups.map((group) => {
            const visibleItems = group.items.filter((item) => {
              if (item.requireApprovedResponder && user?.responderStatus !== 'approved') {
                return false;
              }
              if (item.feature === 'sos' && import.meta.env.VITE_SOS_ENABLED !== 'true') {
                return false;
              }
              return true;
            });

            if (visibleItems.length === 0) return null;

            return (
              <div key={group.group} className={styles.group}>
                <p className={styles.groupTitle}>{group.group}</p>
                <ul className={styles.list}>
                  {visibleItems.map((item) => {
                    const Icon = ICONS[item.icon] || LayoutDashboard;
                    const active = isItemActive(item, location);
                    const isEmergency = item.accent === 'emergency';

                    return (
                      <li key={item.id}>
                        <Link
                          to={item.to}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            styles.link,
                            isEmergency && styles.linkEmergency,
                            active && (isEmergency ? styles.linkEmergencyActive : styles.linkActive)
                          )}
                        >
                          <Icon size={17} className={styles.linkIcon} aria-hidden="true" />
                          <span>{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        <div className={styles.footer}>
          {user?.role === 'user' ? (
            <div className={styles.statusCard}>
              <div>
                <Badge variant={responderMeta.variant} dot>
                  {responderMeta.label}
                </Badge>
              </div>
              <p className={styles.statusNote}>{responderCard.note}</p>
              <Link to={responderCard.ctaTo} className={styles.statusLink}>
                {responderCard.ctaLabel}
              </Link>
            </div>
          ) : null}

          <a href="tel:112" className={styles.call112}>
            <PhoneCall size={16} className={styles.call112Icon} aria-hidden="true" />
            <span>Life-threatening? Call 112</span>
          </a>
        </div>
      </aside>
    </>
  );
}
