import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'info', duration = 3600) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, dismiss }}>
      {children}
      <div
        aria-live="polite"
        aria-label="Notifications"
        className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 items-center pointer-events-none px-4 w-full max-w-md"
      >
        {toasts.map((toast) => {
          const isError = toast.type === 'error';
          const isSuccess = toast.type === 'success';
          return (
            <div
              key={toast.id}
              role="status"
              className={`toast-enter pointer-events-auto w-full flex items-center gap-3 px-4 py-3 rounded-full border shadow-overlay text-sm font-medium ${
                isError
                  ? 'bg-danger-soft border-danger text-danger'
                  : isSuccess
                  ? 'bg-accent text-accent-contrast border-accent'
                  : 'bg-surface border-rule-strong text-ink'
              }`}
            >
              {isError ? (
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : isSuccess ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span className="flex-1 truncate">{toast.message}</span>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="p-0.5 rounded-full opacity-80 hover:opacity-100"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { showToast: () => {}, dismiss: () => {} };
  }
  return ctx;
};

export default ToastContext;
