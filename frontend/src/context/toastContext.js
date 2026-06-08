import { createContext } from 'react';

/**
 * The ToastContext value is `{ toasts, addToast, removeToast, success, error, info, warning }`.
 * Throws (via useToast) if used outside a <ToastProvider>.
 */
export const ToastContext = createContext(null);
