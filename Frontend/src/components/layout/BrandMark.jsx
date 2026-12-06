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
        <rect x="1.5" y="1.5" width="29" height="29" rx="7" fill="#0A1220" stroke="#14B8A6" strokeOpacity="0.48" strokeWidth="1.5" />
        <circle cx="16" cy="16" r="8.5" stroke="#14B8A6" strokeOpacity="0.4" strokeWidth="1.5" />
        <path d="M16 7.5V11M16 21V24.5M7.5 16H11M21 16H24.5" stroke="#2DD4BF" strokeWidth="1.75" strokeLinecap="round" />
        <circle cx="16" cy="16" r="3.25" fill="#2DD4BF" />
      </svg>
      <span className={styles.wordmark}>NearAid</span>
    </Link>
  );
}
