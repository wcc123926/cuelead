import { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { Check, Trash2, AlertCircle } from 'lucide-react';

const ToastContext = createContext(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

let toastIdCounter = 0;

function generateToastId() {
  toastIdCounter += 1;
  return `toast-${toastIdCounter}`;
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'success', duration = 3000) => {
    const id = generateToastId();
    const newToast = { id, message, type };
    setToasts((prev) => [...prev, newToast]);

    if (duration > 0) {
      setTimeout(() => removeToast(id), duration);
    }
  }, [removeToast]);

  const value = {
    showToast,
    showSuccess: (msg) => showToast(msg, 'success'),
    showError: (msg) => showToast(msg, 'error', 5000),
    removeToast,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        style={{
          position: 'fixed',
          top: 16,
          right: 16,
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          pointerEvents: 'none',
        }}
      >
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            toast={toast}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onClose }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => {
      setIsVisible(true);
    });
  }, []);

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return <Check size={16} color="#22c55e" />;
      case 'error':
        return <AlertCircle size={16} color="#ef4444" />;
      case 'delete':
        return <Trash2 size={16} color="#ef4444" />;
      default:
        return <Check size={16} color="#22c55e" />;
    }
  };

  const getBgColor = () => {
    switch (toast.type) {
      case 'error':
        return 'rgba(239, 68, 68, 0.1)';
      case 'delete':
        return 'rgba(239, 68, 68, 0.1)';
      default:
        return 'var(--color-bg-elevated)';
    }
  };

  const getBorderColor = () => {
    switch (toast.type) {
      case 'error':
        return 'rgba(239, 68, 68, 0.3)';
      case 'delete':
        return 'rgba(239, 68, 68, 0.3)';
      default:
        return 'var(--color-border-subtle)';
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        pointerEvents: 'auto',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 14px',
        background: getBgColor(),
        border: `1px solid ${getBorderColor()}`,
        borderRadius: 8,
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.25)',
        fontFamily: "'Geist Sans', sans-serif",
        fontSize: 13,
        color: 'var(--color-text-primary)',
        transform: isVisible ? 'translateX(0)' : 'translateX(20px)',
        opacity: isVisible ? 1 : 0,
        transition: 'transform 200ms ease-out, opacity 200ms ease-out',
      }}
    >
      {getIcon()}
      <span>{toast.message}</span>
    </div>
  );
}
