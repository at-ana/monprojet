import React from 'react';

const Card = ({
  children,
  title,
  subtitle,
  className = '',
  headerAction,
  padding = true,
  shadow = 'card',
  hover = false,
  ...props
}) => {
  const shadowStyles = {
    none: '',
    xs: 'shadow-xs',
    sm: 'shadow-sm',
    card: 'shadow-card',
    md: 'shadow-md',
    lg: 'shadow-lg',
    xl: 'shadow-xl',
  };

  const hoverStyles = hover
    ? 'transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-secondary-300'
    : 'transition-shadow duration-200';

  return (
    <div
      className={`rounded-2xl border border-secondary-200/80 bg-white ${shadowStyles[shadow]} ${hoverStyles} ${className}`}
      {...props}
    >
      {(title || headerAction) && (
        <div
          className={`flex items-center justify-between gap-4 border-b border-secondary-100 ${
            padding ? 'px-6 py-4' : 'p-4'
          }`}
        >
          <div className="min-w-0">
            {title && (
              <h3 className="text-base font-bold tracking-tight text-secondary-900">{title}</h3>
            )}
            {subtitle && <p className="mt-0.5 text-sm text-secondary-500">{subtitle}</p>}
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </div>
      )}
      <div className={padding ? 'p-6' : ''}>{children}</div>
    </div>
  );
};

export default Card;
