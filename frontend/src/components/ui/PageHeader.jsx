import React from 'react';

/**
 * Consistent page heading used across all routes.
 * Pairs an optional icon + eyebrow with a title, subtitle and right-aligned actions.
 */
const PageHeader = ({ title, subtitle, eyebrow, icon, actions, className = '' }) => {
  return (
    <div
      className={`flex flex-col gap-4 pb-6 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <div className="flex items-start gap-4">
        {icon && (
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 ring-1 ring-inset ring-primary-100 sm:flex">
            {icon}
          </div>
        )}
        <div className="min-w-0">
          {eyebrow && (
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-primary-600">
              {eyebrow}
            </p>
          )}
          <h1 className="text-2xl font-extrabold tracking-tight text-secondary-900 sm:text-[28px]">
            {title}
          </h1>
          {subtitle && <p className="mt-1 text-sm text-secondary-500">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
};

export default PageHeader;
