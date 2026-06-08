import { forwardRef } from 'react';

/**
 * Text input with label + error display.
 * - Renders a floating label above the input
 * - Shows validation errors under the field
 */
const Input = forwardRef(function Input(
  {
    label,
    name,
    type = 'text',
    value,
    onChange,
    placeholder,
    error,
    required = false,
    disabled = false,
    className = '',
    ...rest
  },
  ref
) {
  const id = `input-${name}`;
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        name={name}
        type={type}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        className={
          'px-3 py-2 border rounded-lg text-sm ' +
          'focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-500 ' +
          'disabled:bg-gray-100 disabled:cursor-not-allowed ' +
          (error ? 'border-red-400' : 'border-gray-300')
        }
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        {...rest}
      />
      {error && (
        <p id={`${id}-error`} className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
});

export default Input;
