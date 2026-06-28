import React from 'react';
import { Inbox } from 'lucide-react';

const EmptyState = ({
  title = 'Aucune donnée',
  message = "Il n'y a aucune donnée à afficher pour le moment.",
  icon,
  action,
  className = '',
}) => {
  return (
    <div className={`flex flex-col items-center justify-center px-6 py-14 text-center ${className}`}>
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary-100 text-secondary-400 ring-1 ring-inset ring-secondary-200">
        {icon || <Inbox className="h-7 w-7" />}
      </div>
      <h3 className="mb-1.5 text-lg font-bold text-secondary-900">{title}</h3>
      <p className="mb-6 max-w-md text-sm text-secondary-500">{message}</p>
      {action && <div>{action}</div>}
    </div>
  );
};

export default EmptyState;
