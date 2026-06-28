import React from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { CheckCircle2, XCircle, Info, AlertTriangle } from 'lucide-react';

const baseStyle = {
  background: '#ffffff',
  color: '#0f172a',
  padding: '12px 14px',
  borderRadius: '14px',
  fontWeight: 500,
  fontSize: '14px',
  border: '1px solid #e2e8f0',
  boxShadow: '0 12px 28px -6px rgb(16 24 40 / 0.12), 0 4px 10px -4px rgb(16 24 40 / 0.06)',
};

const iconProps = { size: 20, strokeWidth: 2.2 };

export const showToast = {
  success: (message, options = {}) =>
    toast.success(message, {
      duration: 4000,
      position: 'top-right',
      style: baseStyle,
      icon: <CheckCircle2 {...iconProps} className="text-success-600" />,
      ...options,
    }),

  error: (message, options = {}) =>
    toast.error(message, {
      duration: 5000,
      position: 'top-right',
      style: baseStyle,
      icon: <XCircle {...iconProps} className="text-error-600" />,
      ...options,
    }),

  loading: (message, options = {}) =>
    toast.loading(message, {
      position: 'top-right',
      style: baseStyle,
      ...options,
    }),

  info: (message, options = {}) =>
    toast(message, {
      duration: 4000,
      position: 'top-right',
      icon: <Info {...iconProps} className="text-primary-600" />,
      style: baseStyle,
      ...options,
    }),

  warning: (message, options = {}) =>
    toast(message, {
      duration: 4000,
      position: 'top-right',
      icon: <AlertTriangle {...iconProps} className="text-warning-600" />,
      style: baseStyle,
      ...options,
    }),

  dismiss: (toastId) => (toastId ? toast.dismiss(toastId) : toast.dismiss()),

  promise: (promise, messages, options = {}) =>
    toast.promise(
      promise,
      {
        loading: messages.loading || 'Chargement...',
        success: messages.success || 'Succès !',
        error: messages.error || 'Erreur !',
      },
      { position: 'top-right', style: baseStyle, ...options }
    ),
};

export const ToastContainer = () => (
  <Toaster
    position="top-right"
    reverseOrder={false}
    gutter={10}
    containerStyle={{ top: 20, right: 20 }}
    toastOptions={{
      duration: 4000,
      style: baseStyle,
      success: { icon: <CheckCircle2 {...iconProps} className="text-success-600" /> },
      error: { icon: <XCircle {...iconProps} className="text-error-600" /> },
    }}
  />
);

export default showToast;
