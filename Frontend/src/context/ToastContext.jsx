import { useCallback, useMemo, useRef, useState } from 'react';
import { ToastViewport } from '../components/ui/Toast';
import { ToastContext } from './toastContextValue';

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextIdRef = useRef(1);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, message, variant = 'info', duration = 4500 }) => {
      const id = nextIdRef.current++;
      setToasts((prev) => [...prev.slice(-3), { id, title, message, variant }]);
      if (duration > 0) {
        window.setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
      return id;
    },
    [dismissToast]
  );

  const value = useMemo(
    () => ({
      addToast,
      dismissToast,
      success: (message, title) => addToast({ title, message, variant: 'success' }),
      error: (message, title) => addToast({ title, message, variant: 'error', duration: 6000 }),
      warning: (message, title) => addToast({ title, message, variant: 'warning' }),
      info: (message, title) => addToast({ title, message, variant: 'info' }),
    }),
    [addToast, dismissToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  );
}
