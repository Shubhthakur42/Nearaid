import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '../../utils/cn';
import styles from './Toast.module.css';

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

export function ToastViewport({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div className={styles.viewport} aria-label="Notifications">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.variant] || Info;
        const isAssertive = toast.variant === 'error';
        return (
          <div
            key={toast.id}
            role={isAssertive ? 'alert' : 'status'}
            aria-live={isAssertive ? 'assertive' : 'polite'}
            className={cn(styles.toast, styles[toast.variant || 'info'])}
          >
            <Icon size={18} className={styles.icon} aria-hidden="true" />
            <div className={styles.content}>
              {toast.title ? <p className={styles.title}>{toast.title}</p> : null}
              {toast.message ? <p className={styles.message}>{toast.message}</p> : null}
            </div>
            <button
              type="button"
              className={styles.dismiss}
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
