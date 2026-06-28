import React, { forwardRef } from 'react';

const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    type = 'text',
    disabled = false,
    required = false,
    icon,
    className = '',
    containerClassName = '',
    ...props
  },
  ref
) {
  const baseStyles =
    'w-full rounded-lg border bg-white text-sm text-secondary-900 shadow-xs transition-all duration-200 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-secondary-100 placeholder:text-secondary-400';

  const stateStyles = error
    ? 'border-error-400 focus:border-error-500 focus:ring-error-500/30'
    : 'border-secondary-300 focus:border-primary-500 focus:ring-primary-500/30';

  const padding = icon ? 'pl-10 pr-3.5 py-2.5' : 'px-3.5 py-2.5';

  return (
    <div className={containerClassName}>
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-secondary-700">
          {label}
          {required && <span className="ml-1 text-error-500">*</span>}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-secondary-400">
            {icon}
          </span>
        )}
        <input
          ref={ref}
          type={type}
          disabled={disabled}
          aria-invalid={!!error}
          className={`${baseStyles} ${stateStyles} ${padding} ${className}`}
          {...props}
        />
      </div>
      {error && <p className="mt-1.5 text-sm text-error-600">{error}</p>}
      {helperText && !error && <p className="mt-1.5 text-sm text-secondary-500">{helperText}</p>}
    </div>
  );
});

export default Input;
