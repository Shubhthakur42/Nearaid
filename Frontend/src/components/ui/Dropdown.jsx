import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '../../utils/cn';
import styles from './Dropdown.module.css';

export function Dropdown({
  trigger,
  align = 'end',
  menuLabel = 'Menu',
  className,
  children,
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn(styles.dropdown, className)}>
      {trigger({
        open,
        toggle: () => setOpen((prev) => !prev),
        close: () => setOpen(false),
        triggerProps: {
          'aria-expanded': open,
          'aria-haspopup': 'menu',
          'aria-controls': open ? menuId : undefined,
        },
      })}

      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-label={menuLabel}
          className={cn(
            styles.menu,
            align === 'end' ? styles.alignEnd : styles.alignStart
          )}
        >
          {typeof children === 'function' ? children({ close: () => setOpen(false) }) : children}
        </div>
      ) : null}
    </div>
  );
}
