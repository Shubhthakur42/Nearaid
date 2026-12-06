import { cn } from '../../utils/cn';
import styles from './Card.module.css';

export function Card({
  as: Component = 'div',
  surface = 'surface1',
  padding = 'padMd',
  radius = 'md',
  className,
  children,
  ...props
}) {
  return (
    <Component
      className={cn(
        styles.card,
        surface !== 'surface1' && styles[surface],
        padding && styles[padding],
        radius === 'lg' && styles.lg,
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
