import React from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';
import Button from './Button';

const ErrorState = ({
  title = 'Une erreur est survenue',
  message = 'Impossible de charger les données. Veuillez réessayer.',
  onRetry,
  className = '',
}) => {
  return (
    <div className={`flex flex-col items-center justify-center px-6 py-14 text-center ${className}`}>
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-error-50 text-error-600 ring-1 ring-inset ring-error-100">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h3 className="mb-1.5 text-lg font-bold text-secondary-900">{title}</h3>
      <p className="mb-6 max-w-md text-sm text-secondary-500">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry} icon={<RotateCw className="h-4 w-4" />}>
          Réessayer
        </Button>
      )}
    </div>
  );
};

export default ErrorState;
