import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { getStatuses, getStatusLabels, PRIORITIES, PRIORITY_LABELS } from '../../lib/constants';

const selectStyles = {
  background: 'var(--color-bg-base)',
  border: '1px solid var(--color-border-subtle)',
  borderRadius: 6,
  padding: '6px 10px',
  fontSize: 12,
  fontFamily: "'Geist Sans', sans-serif",
  color: 'var(--color-text-primary)',
  cursor: 'pointer',
  outline: 'none',
  appearance: 'none',
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' fill='%238494a7' viewBox='0 0 16 16'%3E%3Cpath d='M8 11L3 6h10z'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 8px center',
  paddingRight: 24,
};

export default function BulkActionBar({ selectedCount, onStatusChange, onPriorityChange, onDelete }) {
  const [statusKey, setStatusKey] = useState(0);
  const [priorityKey, setPriorityKey] = useState(0);

  const isVisible = selectedCount > 0;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 12,
        left: 16,
        right: 16,
        background: 'var(--color-bg-overlay)',
        borderRadius: 8,
        padding: '10px 16px',
        boxShadow: '0 -4px 16px rgba(0, 0, 0, 0.3)',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        zIndex: 10,
        transform: isVisible ? 'translateY(0)' : 'translateY(16px)',
        opacity: isVisible ? 1 : 0,
        pointerEvents: isVisible ? 'auto' : 'none',
        transition: 'transform 200ms ease-out, opacity 200ms ease-out',
      }}
    >
      {/* Count */}
      <span style={{
        fontSize: 13,
        fontFamily: "'Geist Sans', sans-serif",
        color: 'var(--color-text-primary)',
        fontWeight: 500,
        whiteSpace: 'nowrap',
      }}>
        {selectedCount} selected
      </span>

      <div style={{ flex: 1 }} />

      {/* Status dropdown */}
      <select
        key={`status-${statusKey}`}
        defaultValue=""
        onChange={(e) => {
          onStatusChange(e.target.value);
          setStatusKey(k => k + 1);
        }}
        style={selectStyles}
      >
        <option value="" disabled>Status...</option>
        {getStatuses().map(s => (
          <option key={s} value={s}>{getStatusLabels()[s]}</option>
        ))}
      </select>

      {/* Priority dropdown */}
      <select
        key={`priority-${priorityKey}`}
        defaultValue=""
        onChange={(e) => {
          onPriorityChange(e.target.value);
          setPriorityKey(k => k + 1);
        }}
        style={selectStyles}
      >
        <option value="" disabled>Priority...</option>
        {PRIORITIES.map(p => (
          <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
        ))}
      </select>

      {/* Delete button */}
      <button
        onClick={onDelete}
        style={{
          background: 'none',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: 6,
          padding: '6px 12px',
          color: '#f87171',
          fontSize: 12,
          fontWeight: 500,
          fontFamily: "'Geist Sans', sans-serif",
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          transition: 'background 150ms, border-color 150ms',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
          e.currentTarget.style.borderColor = '#ef4444';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'none';
          e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.3)';
        }}
      >
        <Trash2 size={14} />
        Delete
      </button>
    </div>
  );
}
