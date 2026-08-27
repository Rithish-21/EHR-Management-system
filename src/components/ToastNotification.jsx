import React from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export default function ToastNotification({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => {
        let icon = <Info size={18} className="toast-icon info" />;
        let typeClass = 'toast-info';

        if (toast.type === 'success') {
          icon = <CheckCircle2 size={18} className="toast-icon success" />;
          typeClass = 'toast-success';
        } else if (toast.type === 'error') {
          icon = <AlertCircle size={18} className="toast-icon error" />;
          typeClass = 'toast-error';
        } else if (toast.type === 'warning') {
          icon = <AlertTriangle size={18} className="toast-icon warning" />;
          typeClass = 'toast-warning';
        }

        return (
          <div key={toast.id} className={`toast-card ${typeClass}`}>
            <div className="toast-content">
              {icon}
              <div className="toast-message">
                {toast.title && <div className="toast-title">{toast.title}</div>}
                <div className="toast-body">{toast.message}</div>
              </div>
            </div>
            <button 
              className="toast-close-btn" 
              onClick={() => onDismiss(toast.id)}
              aria-label="Close notification"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
