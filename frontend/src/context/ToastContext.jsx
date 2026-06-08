import { useCallback, useMemo, useRef, useState } from 'react';
import { ToastContext } from './toastContext';

let toastIdCounter = 0;

/**
 * <ToastProvider> exposes a single function — `addToast({ type, message, duration })` —
 * and renders a stack of toast cards in the top-right corner.
 *
 * Toasts auto-dismiss after `duration` ms (default 4000). The user can also
 * dismiss manually with the ✕ button.
 */
export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const addToast = useCallback(
    ({ type = 'info', message = '', duration = 4000 } = {}) => {
      const id = ++toastIdCounter;
      setToasts((prev) => [...prev, { id, type, message }]);
      if (duration > 0) {
        const timer = setTimeout(() => removeToast(id), duration);
        timers.current.set(id, timer);
      }
      return id;
    },
    [removeToast]
  );

  const value = useMemo(
    () => ({
      toasts,
      addToast,
      removeToast,
      // Convenience shorthands
      success: (message, opts) => addToast({ type: 'success', message, ...opts }),
      error: (message, opts) => addToast({ type: 'error', message, duration: 6000, ...opts }),
      info: (message, opts) => addToast({ type: 'info', message, ...opts }),
      warning: (message, opts) => addToast({ type: 'warning', message, ...opts }),
    }),
    [toasts, addToast, removeToast]
  );

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
};
