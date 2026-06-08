/**
 * Reusable button with variants.
 * Variants: primary | secondary | danger | ghost
 * Sizes:    sm | md | lg
 */
const VARIANTS = {
  primary:
    'bg-primary-600 hover:bg-primary-700 text-white shadow-sm disabled:bg-primary-300',
  secondary:
    'bg-white hover:bg-gray-50 text-gray-800 border border-gray-300 shadow-sm disabled:opacity-60',
  danger:
    'bg-red-600 hover:bg-red-700 text-white shadow-sm disabled:bg-red-300',
  ghost:
    'bg-transparent hover:bg-gray-100 text-gray-700 disabled:opacity-60',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-base',
};

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  disabled = false,
  loading = false,
  ...rest
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-lg min-h-11 ' +
    'transition-all duration-150 active:scale-95 transform motion-reduce:transition-none motion-reduce:active:scale-100 ' +
    'focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 ' +
    'disabled:cursor-not-allowed disabled:active:scale-100';

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${base} ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    >
      {loading && (
        <span
          className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"
          aria-hidden
        />
      )}
      {children}
    </button>
  );
};

export default Button;
