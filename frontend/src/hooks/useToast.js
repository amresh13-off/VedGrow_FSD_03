import { useContext } from 'react';
import { ToastContext } from '../context/toastContext';

/**
 * Convenience hook for firing toasts.
 * Throws if used outside <ToastProvider>.
 *
 * Returns:
 *   { success, error, info, warning, addToast, removeToast, toasts }
 */
export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside a <ToastProvider>');
  }
  return ctx;
};
