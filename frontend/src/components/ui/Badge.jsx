import React from 'react';

const Badge = ({
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  className = '',
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center gap-1.5 font-semibold rounded-full ring-1 ring-inset whitespace-nowrap';

  const variants = {
    default: 'bg-secondary-100 text-secondary-700 ring-secondary-200',
    primary: 'bg-primary-50 text-primary-700 ring-primary-200',
    success: 'bg-success-50 text-success-700 ring-success-200',
    warning: 'bg-warning-50 text-warning-700 ring-warning-200',
    error: 'bg-error-50 text-error-700 ring-error-200',
    info: 'bg-primary-50 text-primary-700 ring-primary-200',
    neutral: 'bg-secondary-100 text-secondary-700 ring-secondary-200',
  };

  const dotColors = {
    default: 'bg-secondary-400',
    primary: 'bg-primary-500',
    success: 'bg-success-500',
    warning: 'bg-warning-500',
    error: 'bg-error-500',
    info: 'bg-primary-500',
    neutral: 'bg-secondary-400',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-0.5 text-xs',
    lg: 'px-3 py-1 text-sm',
  };

  return (
    <span className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dotColors[variant]}`} />}
      {children}
    </span>
  );
};

export default Badge;
