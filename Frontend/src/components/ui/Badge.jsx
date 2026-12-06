import { cn } from '../../utils/cn';
import styles from './Badge.module.css';

export function Badge({ variant = 'neutral', dot = false, icon: Icon, className, children }) {
  return (
    <span className={cn(styles.badge, styles[variant], className)}>
      {Icon ? <Icon size={13} aria-hidden="true" /> : dot ? <span className={styles.dot} aria-hidden="true" /> : null}
      <span>{children}</span>
    </span>
  );
}
