import { cn } from '../../utils/cn';
import styles from './Avatar.module.css';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Avatar({ name, size = 'md', className }) {
  return (
    <span
      className={cn(styles.avatar, styles[size], className)}
      aria-label={name ? `${name} avatar` : 'User avatar'}
      role="img"
    >
      {getInitials(name)}
    </span>
  );
}
