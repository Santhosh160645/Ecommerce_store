export default function ToastCenter({ toasts, onClose }) {
  return (
    <div
      className="toast-container position-fixed top-0 end-0 p-3 app-toast-container"
      style={{ zIndex: 9999, pointerEvents: 'none', maxWidth: '100vw' }}
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast show text-bg-${toast.variant}`}
          role="alert"
          style={{ pointerEvents: 'none', maxWidth: 'calc(100vw - 24px)' }}
        >
          <div className="toast-header">
            <strong className="me-auto">ShopHub</strong>
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={() => onClose(toast.id)}
              style={{ pointerEvents: 'auto' }}
            />
          </div>
          <div className="toast-body">
            {toast.message}
          </div>
        </div>
      ))}
    </div>
  );
}
