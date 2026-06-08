import { useToast } from '../hooks/useToast';

const DOTS = {
  success: 'bg-green-500',
  error: 'bg-red-500',
  info: 'bg-blue-500',
  warning: 'bg-amber-500',
};

const STYLES = {
  success: 'bg-green-50 border-green-200 text-green-800',
  error: 'bg-red-50 border-red-200 text-red-800',
  info: 'bg-blue-50 border-blue-200 text-blue-800',
  warning: 'bg-amber-50 border-amber-200 text-amber-800',
};

/**
 * Stacked toast container. Renders fixed at the top-right of the screen.
 * Use <ToastContainer /> once near the root of the app.
 */
const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-full max-w-sm pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role={t.type === 'error' ? 'alert' : 'status'}
          className={
            'flex items-start gap-3 p-3 pr-2 border rounded-lg shadow-sm pointer-events-auto ' +
            'animate-[slideIn_0.2s_ease-out] ' +
            STYLES[t.type]
          }
        >
          <span className={'mt-1 w-2.5 h-2.5 rounded-full flex-shrink-0 ' + DOTS[t.type]} aria-hidden />
          <p className="flex-1 text-sm leading-5 break-words">{t.message}</p>
          <button
            type="button"
            onClick={() => removeToast(t.id)}
            className="text-current opacity-60 hover:opacity-100 px-1 -mt-0.5"
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
