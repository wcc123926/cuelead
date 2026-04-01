import { useEffect, useState } from 'react';

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(() => setVisible(true));
    } else {
      setVisible(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onCancel}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.6)',
        backdropFilter: 'blur(4px)',
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: visible ? 1 : 0,
        transition: 'opacity 150ms ease',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--color-bg-surface)',
          border: '1px solid var(--color-border-subtle)',
          borderRadius: 12,
          width: 400,
          maxWidth: '90vw',
          transform: visible ? 'scale(1)' : 'scale(0.97)',
          transition: 'transform 150ms ease',
        }}
      >
        {/* Title */}
        <div style={{
          padding: 20,
          borderBottom: '1px solid var(--color-border-subtle)',
          fontSize: 16,
          fontWeight: 600,
          fontFamily: "'Geist Sans', sans-serif",
          color: 'var(--color-text-primary)',
        }}>
          {title}
        </div>

        {/* Message */}
        <div style={{
          padding: 20,
          fontSize: 13,
          color: 'var(--color-text-secondary)',
          lineHeight: 1.5,
          fontFamily: "'Geist Sans', sans-serif",
        }}>
          {message}
        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 20px',
          borderTop: '1px solid var(--color-border-subtle)',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 8,
        }}>
          <button
            onClick={onCancel}
            style={{
              background: 'none',
              border: '1px solid var(--color-border-subtle)',
              borderRadius: 6,
              padding: '8px 16px',
              fontSize: 12,
              fontFamily: "'Geist Sans', sans-serif",
              color: 'var(--color-text-secondary)',
              cursor: 'pointer',
            }}
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            style={{
              background: destructive ? '#ef4444' : 'var(--color-accent)',
              color: destructive ? '#fff' : '#06090f',
              border: 'none',
              borderRadius: 6,
              padding: '8px 16px',
              fontSize: 12,
              fontWeight: 600,
              fontFamily: "'Geist Sans', sans-serif",
              cursor: 'pointer',
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
