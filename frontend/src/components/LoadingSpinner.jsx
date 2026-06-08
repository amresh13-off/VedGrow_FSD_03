/**
 * Animated loading spinner.
 * - `size` is a tailwind sizing class (e.g. 'w-8 h-8')
 * - `label` is read by screen readers; the spinner is `aria-hidden`.
 */
const LoadingSpinner = ({ size = 'w-8 h-8', label = 'Loading' }) => (
  <div
    role="status"
    className="flex items-center justify-center gap-3 text-gray-500"
  >
    <span
      aria-hidden
      className={`${size} border-[3px] border-primary-200 border-t-primary-600 rounded-full animate-spin`}
    />
    <span className="sr-only">{label}</span>
  </div>
);

export default LoadingSpinner;
