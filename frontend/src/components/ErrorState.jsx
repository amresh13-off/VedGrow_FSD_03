import Button from './Button';

/**
 * Error-state placeholder with optional retry button.
 */
const ErrorState = ({
  title = 'Something went wrong',
  message = 'Please try again in a moment.',
  onRetry,
}) => (
  <div className="flex flex-col items-center justify-center text-center py-16 px-6 bg-red-50 rounded-2xl border border-red-200">
    <h3 className="text-lg font-semibold text-red-800">{title}</h3>
    <p className="mt-1 text-sm text-red-600 max-w-md">{message}</p>
    {onRetry && (
      <div className="mt-6">
        <Button variant="primary" onClick={onRetry}>
          Try again
        </Button>
      </div>
    )}
  </div>
);

export default ErrorState;
