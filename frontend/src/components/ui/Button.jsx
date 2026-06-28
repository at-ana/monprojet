import React from 'react';

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  loading = false,
  fullWidth = false,
  className = '',
  icon,
  onClick,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none active:scale-[0.98] cursor-pointer select-none';

  const variants = {
    primary:
      'bg-primary-600 text-white shadow-sm hover:bg-primary-700 hover:shadow-ring-primary focus-visible:ring-primary-500 active:bg-primary-800',
    secondary:
      'bg-secondary-900 text-white shadow-sm hover:bg-secondary-800 focus-visible:ring-secondary-700',
    outline:
      'border border-secondary-300 bg-white text-secondary-700 shadow-xs hover:bg-secondary-50 hover:border-secondary-400 focus-visible:ring-primary-500',
    danger:
      'bg-error-600 text-white shadow-sm hover:bg-error-700 focus-visible:ring-error-500 active:bg-error-800',
    success:
      'bg-success-600 text-white shadow-sm hover:bg-success-700 focus-visible:ring-success-500 active:bg-success-700',
    ghost:
      'text-secondary-600 hover:bg-secondary-100 hover:text-secondary-900 focus-visible:ring-secondary-400',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...props}
    >
      {loading && (
        <svg
          className="-ml-0.5 h-4 w-4 animate-spin"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {!loading && icon}
      {children}
    </button>
  );
};

export default Button;
