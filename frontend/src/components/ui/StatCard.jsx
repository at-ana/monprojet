import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

/**
 * KPI card for dashboards. Color-coded by `variant`, with an icon chip,
 * large tabular value and optional trend / hint line.
 */
const VARIANTS = {
  primary: { chip: 'bg-primary-50 text-primary-600 ring-primary-100', bar: 'bg-primary-500' },
  success: { chip: 'bg-success-50 text-success-600 ring-success-100', bar: 'bg-success-500' },
  warning: { chip: 'bg-warning-50 text-warning-600 ring-warning-100', bar: 'bg-warning-500' },
  error: { chip: 'bg-error-50 text-error-600 ring-error-100', bar: 'bg-error-500' },
  neutral: { chip: 'bg-secondary-100 text-secondary-600 ring-secondary-200', bar: 'bg-secondary-400' },
};

const StatCard = ({
  label,
  value,
  icon,
  variant = 'primary',
  hint,
  trend, // number: positive = up (good), negative = down
  trendLabel,
  className = '',
}) => {
  const v = VARIANTS[variant] || VARIANTS.primary;
  const trendUp = typeof trend === 'number' && trend >= 0;

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-secondary-200/80 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${className}`}
    >
      <span className={`absolute inset-x-0 top-0 h-1 ${v.bar} opacity-80`} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-secondary-500">{label}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-secondary-900 tabular-nums">
            {value}
          </p>
        </div>
        {icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${v.chip}`}
          >
            {icon}
          </div>
        )}
      </div>

      {(typeof trend === 'number' || hint) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {typeof trend === 'number' && (
            <span
              className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold ${
                trendUp ? 'bg-success-50 text-success-700' : 'bg-error-50 text-error-700'
              }`}
            >
              {trendUp ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
              {Math.abs(trend)}%
            </span>
          )}
          {(trendLabel || hint) && (
            <span className="truncate text-secondary-500">{trendLabel || hint}</span>
          )}
        </div>
      )}
    </div>
  );
};

export default StatCard;
