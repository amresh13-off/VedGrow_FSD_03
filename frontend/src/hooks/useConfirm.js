import { useContext } from 'react';
import { ConfirmContext } from '../context/confirmContext';

/**
 * Hook for showing a confirmation dialog.
 *
 * const ok = await confirm({ title: 'Delete?', message: 'Cannot undo.', danger: true });
 *
 * Throws if used outside <ConfirmProvider>.
 */
export const useConfirm = () => {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error('useConfirm must be used inside a <ConfirmProvider>');
  }
  return ctx.confirm;
};
