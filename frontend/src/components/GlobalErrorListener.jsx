import { useEffect } from 'react';
import { useToast } from '../hooks/useToast';
import { registerGlobalErrorHandler } from '../services/api';

/**
 * Mounts a side effect that pipes global API errors (network / 5xx) into
 * the toast system. Rendered once at the app root inside the ToastProvider.
 *
 * Per-page 4xx errors are intentionally NOT piped here because each page
 * already handles them inline (form validation, ErrorState, etc.).
 */
const GlobalErrorListener = () => {
  const toast = useToast();

  useEffect(() => {
    return registerGlobalErrorHandler(({ message }) => {
      toast.error(message);
    });
  }, [toast]);

  return null;
};

export default GlobalErrorListener;
