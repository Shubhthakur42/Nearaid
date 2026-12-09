import { Link } from 'react-router-dom';
import styles from './BrandMark.module.css';

export function BrandMark({ to = '/', size = 'md' }) {
  return (
    <Link to={to} className={`${styles.brand} ${size === 'sm' ? styles.sm : ''}`} aria-label="NearAid home">
      <svg
        width={size === 'sm' ? 24 : 28}
        height={size === 'sm' ? 24 : 28}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className={styles.mark}
      >
        <rect x="1.5" y="1.5" width="29" height="29" rx="7" fill="#171619" stroke="#886A4A" strokeOpacity="0.72" strokeWidth="1.5" />
        <circle cx="16" cy="16" r="8.5" stroke="#886A4A" strokeOpacity="0.72" strokeWidth="1.5" />
        <path d="M16 7.5V11M16 21V24.5M7.5 16H11M21 16H24.5" stroke="#F2C94C" strokeWidth="1.75" strokeLinecap="round" />
        <circle cx="16" cy="16" r="3.25" fill="#F2C94C" />
      </svg>
      <span className={styles.wordmark}>
        <span className={styles.near}>Near</span>
        <span className={styles.aid}>Aid</span>
      </span>
    </Link>
  );
}
