import { useEffect } from 'react';

const AUTO_DISMISS_MS = 3000;

const VARIANT_META = {
  success: { icon: '✅', label: 'Success' },
  warning: { icon: '⚠️', label: 'Notice' },
  danger: { icon: '🚨', label: 'Error' },
  info: { icon: 'ℹ️', label: 'Info' },
};

function ToastItem({ toast, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => onClose(toast.id), AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [toast.id, onClose]);

  const meta = VARIANT_META[toast.variant] || VARIANT_META.info;

  return (
    <div
      className={`app-toast app-toast-${toast.variant}`}
      role="alert"
      aria-live="assertive"
      style={{ maxWidth: 'min(380px, calc(100vw - 24px))' }}
    >
      <span className="app-toast-icon" aria-hidden="true">{meta.icon}</span>
      <div className="app-toast-body">
        <div className="app-toast-header">
          <strong>{meta.label}</strong>
          <button
            type="button"
            className="app-toast-close"
            aria-label="Close"
            onClick={() => onClose(toast.id)}
          >
            ×
          </button>
        </div>
        <div className="app-toast-message">{toast.message}</div>
      </div>
      <span
        className="app-toast-progress"
        style={{ animationDuration: `${AUTO_DISMISS_MS}ms` }}
        aria-hidden="true"
      />
    </div>
  );
}

export default function ToastCenter({ toasts, onClose }) {
  return (
    <div
      className="toast-container position-fixed top-0 end-0 p-3 app-toast-container"
      style={{ zIndex: 9999, pointerEvents: 'none', maxWidth: '100vw' }}
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={onClose} />
      ))}
    </div>
  );
}