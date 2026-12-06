import { cn } from '../../utils/cn';
import styles from './Skeleton.module.css';

export function Skeleton({ width, height, radius, className }) {
  return (
    <span
      aria-hidden="true"
      className={cn(styles.skeleton, className)}
      style={{
        inlineSize: width,
        blockSize: height,
        borderRadius: radius,
      }}
    />
  );
}
