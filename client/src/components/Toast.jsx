// src/components/Toast.jsx
// Toast notification display component

import { useToast } from '@/context/ToastContext.jsx';
import { useEffect } from 'react';

const getToastStyles = (type) => {
  const baseStyles = 'fixed right-4 bottom-4 px-4 py-3 rounded-lg shadow-lg text-white font-medium animate-slide-in';
  
  const typeStyles = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    warning: 'bg-yellow-500',
    info: 'bg-blue-500',
  };

  return `${baseStyles} ${typeStyles[type] || typeStyles.info}`;
};

const ToastItem = ({ toast, onRemove }) => {
  useEffect(() => {
    const timer = setTimeout(() => onRemove(toast.id), 3000);
    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  return (
    <div className={getToastStyles(toast.type)}>
      <div className="flex items-center gap-2">
        {toast.type === 'success' && <span>✓</span>}
        {toast.type === 'error' && <span>✕</span>}
        {toast.type === 'warning' && <span>⚠</span>}
        {toast.type === 'info' && <span>ℹ</span>}
        <span>{toast.message}</span>
      </div>
    </div>
  );
};

export const Toast = () => {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed bottom-0 right-0 pointer-events-none">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto mb-2">
          <ToastItem toast={toast} onRemove={removeToast} />
        </div>
      ))}
    </div>
  );
};

export default Toast;