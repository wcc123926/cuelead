import { useState, useRef, useEffect } from 'react';
import { Trash2, ChevronDown, CheckCircle, Loader2 } from 'lucide-react';
import { getStatuses, getStatusLabels, getStatusColors, PRIORITIES, PRIORITY_LABELS, PRIORITY_COLORS } from '../../lib/constants';

function QuickStatusButton({ status, onClick, disabled }) {
  const colors = getStatusColors()[status];
  const label = getStatusLabels()[status];

  return (
    <button
      onClick={() => onClick(status)}
      disabled={disabled}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '6px 12px',
        borderRadius: 6,
        background: disabled ? 'var(--color-bg-elevated)' : (colors?.bg || 'var(--color-bg-elevated)'),
        color: disabled ? 'var(--color-text-tertiary)' : (colors?.color || 'var(--color-text-secondary)'),
        border: `1px solid ${disabled ? 'var(--color-border-subtle)' : (colors?.color || 'var(--color-border-subtle)')}`,
        fontSize: 12,
        fontFamily: "'Geist Sans', sans-serif",
        fontWeight: 500,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        transition: 'transform 100ms, box-shadow 100ms, opacity 100ms',
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = 'translateY(-1px)';
          e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.2)';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          backgroundColor: disabled ? 'var(--color-text-tertiary)' : (colors?.color),
          flexShrink: 0,
        }}
      />
      {label}
    </button>
  );
}

function QuickPriorityButton({ priority, onClick, disabled }) {
  const colors = PRIORITY_COLORS[priority];
  const label = PRIORITY_LABELS[priority];

  return (
    <button
      onClick={() => onClick(priority)}
      disabled={disabled}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: '6px 12px',
        borderRadius: 6,
        background: 'var(--color-bg-elevated)',
        color: disabled ? 'var(--color-text-tertiary)' : (colors?.text || 'var(--color-text-secondary)'),
        border: '1px solid var(--color-border-subtle)',
        fontSize: 12,
        fontFamily: "'Geist Sans', sans-serif",
        fontWeight: 500,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        transition: 'transform 100ms, box-shadow 100ms, border-color 100ms, opacity 100ms',
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = 'translateY(-1px)';
          e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.2)';
          e.currentTarget.style.borderColor = colors?.dot || 'var(--color-border-strong)';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.borderColor = 'var(--color-border-subtle)';
      }}
    >
      <span
        style={{
          width: 5,
          height: 5,
          borderRadius: '50%',
          backgroundColor: disabled ? 'var(--color-text-tertiary)' : (colors?.dot),
          flexShrink: 0,
        }}
      />
      {label}
    </button>
  );
}

export default function BulkActionBar({ selectedCount, onStatusChange, onPriorityChange, onDelete, isLoading = false }) {
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowStatusDropdown(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isLoading) {
      setShowStatusDropdown(false);
    }
  }, [isLoading]);

  const isVisible = selectedCount > 0;
  const statuses = getStatuses();
  const quickStatuses = statuses.slice(0, 3);
  const moreStatuses = statuses.slice(3);

  return (
    <div
      ref={dropdownRef}
      style={{
        position: 'absolute',
        bottom: 12,
        left: 16,
        right: 16,
        background: 'var(--color-bg-overlay)',
        borderRadius: 10,
        padding: '12px 16px',
        boxShadow: '0 -4px 24px rgba(0, 0, 0, 0.35)',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        zIndex: 10,
        transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
        opacity: isVisible ? 1 : 0,
        pointerEvents: isVisible ? 'auto' : 'none',
        transition: 'transform 200ms ease-out, opacity 200ms ease-out',
        flexWrap: 'wrap',
      }}
    >
      {/* Selection info */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        flexShrink: 0,
      }}>
        {isLoading ? (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 28,
            height: 28,
            borderRadius: 6,
            background: 'var(--color-accent-muted)',
          }}>
            <Loader2 size={16} style={{ color: 'var(--color-accent)', animation: 'spin 1s linear infinite' }} />
          </div>
        ) : (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 28,
            height: 28,
            borderRadius: 6,
            background: 'var(--color-accent)',
          }}>
            <CheckCircle size={16} color="#06090f" />
          </div>
        )}
        <span style={{
          fontSize: 13,
          fontFamily: "'Geist Sans', sans-serif",
          color: 'var(--color-text-primary)',
          fontWeight: 600,
          whiteSpace: 'nowrap',
        }}>
          {isLoading ? 'Processing...' : `${selectedCount} selected`}
        </span>
      </div>

      {/* Divider */}
      <div style={{
        width: 1,
        height: 28,
        background: 'var(--color-border-subtle)',
        flexShrink: 0,
      }} />

      {/* Status actions */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        position: 'relative',
      }}>
        <span style={{
          fontSize: 11,
          fontFamily: "'Geist Sans', sans-serif",
          color: 'var(--color-text-tertiary)',
          fontWeight: 500,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          marginRight: 2,
        }}>
          Status:
        </span>
        {quickStatuses.map((s) => (
          <QuickStatusButton
            key={s}
            status={s}
            onClick={onStatusChange}
            disabled={isLoading}
          />
        ))}
        {moreStatuses.length > 0 && (
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => !isLoading && setShowStatusDropdown(!showStatusDropdown)}
              disabled={isLoading}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '6px 10px',
                borderRadius: 6,
                background: 'var(--color-bg-elevated)',
                color: isLoading ? 'var(--color-text-tertiary)' : 'var(--color-text-secondary)',
                border: showStatusDropdown ? '1px solid var(--color-border-strong)' : '1px solid var(--color-border-subtle)',
                fontSize: 12,
                fontFamily: "'Geist Sans', sans-serif",
                fontWeight: 500,
                cursor: isLoading ? 'not-allowed' : 'pointer',
                opacity: isLoading ? 0.6 : 1,
              }}
            >
              More <ChevronDown size={12} style={{
                transform: showStatusDropdown ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 150ms',
              }} />
            </button>
            {showStatusDropdown && (
              <div style={{
                position: 'absolute',
                bottom: '100%',
                right: 0,
                marginBottom: 8,
                background: 'var(--color-bg-elevated)',
                borderRadius: 8,
                boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.3)',
                border: '1px solid var(--color-border-subtle)',
                overflow: 'hidden',
                minWidth: 140,
                zIndex: 20,
              }}>
                {moreStatuses.map((s) => {
                  const colors = getStatusColors()[s];
                  return (
                    <button
                      key={s}
                      onClick={() => {
                        onStatusChange(s);
                        setShowStatusDropdown(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        width: '100%',
                        padding: '10px 14px',
                        background: 'transparent',
                        border: 'none',
                        color: colors?.color || 'var(--color-text-secondary)',
                        fontSize: 12,
                        fontFamily: "'Geist Sans', sans-serif",
                        fontWeight: 500,
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'background 100ms',
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-bg-surface)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                    >
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          backgroundColor: colors?.color,
                          flexShrink: 0,
                        }}
                      />
                      {getStatusLabels()[s]}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Divider */}
      <div style={{
        width: 1,
        height: 28,
        background: 'var(--color-border-subtle)',
        flexShrink: 0,
      }} />

      {/* Priority actions */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        position: 'relative',
      }}>
        <span style={{
          fontSize: 11,
          fontFamily: "'Geist Sans', sans-serif",
          color: 'var(--color-text-tertiary)',
          fontWeight: 500,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          marginRight: 2,
        }}>
          Priority:
        </span>
        {PRIORITIES.map((p) => (
          <QuickPriorityButton
            key={p}
            priority={p}
            onClick={onPriorityChange}
            disabled={isLoading}
          />
        ))}
      </div>

      {/* Spacer */}
      <div style={{ flex: 1, minWidth: 20 }} />

      {/* Delete button */}
      <button
        onClick={onDelete}
        disabled={isLoading}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '6px 14px',
          borderRadius: 6,
          background: 'transparent',
          border: isLoading ? '1px solid var(--color-border-subtle)' : '1px solid rgba(239, 68, 68, 0.3)',
          color: isLoading ? 'var(--color-text-tertiary)' : '#f87171',
          fontSize: 12,
          fontWeight: 500,
          fontFamily: "'Geist Sans', sans-serif",
          cursor: isLoading ? 'not-allowed' : 'pointer',
          opacity: isLoading ? 0.6 : 1,
          transition: 'background 150ms, border-color 150ms, opacity 100ms',
          flexShrink: 0,
        }}
        onMouseEnter={(e) => {
          if (!isLoading) {
            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
            e.currentTarget.style.borderColor = '#ef4444';
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'none';
          e.currentTarget.style.borderColor = isLoading ? 'var(--color-border-subtle)' : 'rgba(239, 68, 68, 0.3)';
        }}
      >
        <Trash2 size={14} />
        Delete
      </button>
    </div>
  );
}
