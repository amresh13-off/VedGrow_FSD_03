import { useCallback, useMemo, useRef, useState } from 'react';
import { ConfirmContext } from './confirmContext';

/**
 * <ConfirmProvider> exposes:
 *   - confirm({ title, message, danger, confirmLabel, cancelLabel }) -> Promise<boolean>
 *   - resolve(value)               -> settle the currently open dialog
 *
 * The Dialog component calls resolve(true|false) from its buttons.
 */
export const ConfirmProvider = ({ children }) => {
  const [dialog, setDialog] = useState(null);
  const resolverRef = useRef(null);

  const resolve = useCallback((value) => {
    if (resolverRef.current) {
      resolverRef.current(value);
      resolverRef.current = null;
    }
    setDialog(null);
  }, []);

  const confirm = useCallback(
    (opts = {}) =>
      new Promise((resolveFn) => {
        resolverRef.current = resolveFn;
        setDialog({
          title: opts.title || 'Are you sure?',
          message: opts.message || 'This action cannot be undone.',
          confirmLabel: opts.confirmLabel || 'Confirm',
          cancelLabel: opts.cancelLabel || 'Cancel',
          danger: !!opts.danger,
        });
      }),
    []
  );

  const value = useMemo(() => ({ confirm, dialog, resolve }), [confirm, dialog, resolve]);

  return <ConfirmContext.Provider value={value}>{children}</ConfirmContext.Provider>;
};
