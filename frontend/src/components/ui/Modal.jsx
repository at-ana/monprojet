import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import Button from './Button';

const Modal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirmer',
  cancelText = 'Annuler',
  variant = 'primary',
  size = 'md',
  loading = false,
  children,
}) => {
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) onClose?.();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizes = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Scrim */}
      <div
        className="absolute inset-0 animate-fade-in bg-secondary-950/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={`relative w-full ${sizes[size]} max-h-[90vh] animate-scale-in overflow-hidden rounded-2xl border border-secondary-200 bg-white shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="flex items-center justify-between gap-4 border-b border-secondary-100 px-6 py-4">
            <h3 className="text-base font-bold tracking-tight text-secondary-900">{title}</h3>
            {onClose && (
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-secondary-400 transition-colors hover:bg-secondary-100 hover:text-secondary-700"
                aria-label="Fermer"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        )}

        <div className="max-h-[calc(90vh-8rem)] overflow-y-auto px-6 py-5">
          {message && <p className="text-sm leading-relaxed text-secondary-600">{message}</p>}
          {children}
        </div>

        {(onConfirm || (onClose && !children)) && (
          <div className="flex justify-end gap-3 border-t border-secondary-100 bg-secondary-50/60 px-6 py-4">
            {onClose && (
              <Button variant="outline" onClick={onClose} disabled={loading}>
                {cancelText}
              </Button>
            )}
            {onConfirm && (
              <Button variant={variant} onClick={onConfirm} loading={loading} disabled={loading}>
                {confirmText}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
