import { useContext, useEffect } from 'react';
import Button from './Button';
import { ConfirmContext } from '../context/confirmContext';

/**
 * Modal confirmation dialog. Renders nothing when no dialog is active.
 *
 * - Backdrop click cancels
 * - Esc cancels
 * - danger=true styles the confirm button red
 */
const ConfirmDialog = () => {
  const { dialog, resolve } = useContext(ConfirmContext);

  useEffect(() => {
    if (!dialog) return;
    const onKey = (e) => {
      if (e.key === 'Escape') resolve(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [dialog, resolve]);

  if (!dialog) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) resolve(false);
      }}
    >
      <div className="bg-white rounded-2xl shadow-xl border border-stone-200 max-w-md w-full p-6 animate-fade-in-scale motion-reduce:animate-fadeIn">
        <h2 id="confirm-title" className="text-lg font-semibold text-gray-900">
          {dialog.title}
        </h2>
        <p className="mt-2 text-sm text-gray-600">{dialog.message}</p>
        <div className="mt-6 flex items-center justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => resolve(false)}>
            {dialog.cancelLabel}
          </Button>
          <Button
            type="button"
            variant={dialog.danger ? 'danger' : 'primary'}
            onClick={() => resolve(true)}
          >
            {dialog.confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
