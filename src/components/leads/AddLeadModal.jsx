import { useState, useEffect, useRef } from 'react';
import { useLeadStore } from '../../stores/leadStore';
import { getStatuses, getStatusLabels, PRIORITIES, PRIORITY_LABELS } from '../../lib/constants';

const defaultForm = {
  business_name: '',
  contact_name: '',
  email: '',
  phone: '',
  website: '',
  location: '',
  status: 'new',
  priority: 'medium',
  notes: '',
};

const inputStyles = {
  width: '100%',
  padding: '10px 12px',
  background: 'var(--color-bg-elevated)',
  border: '1px solid var(--color-border-subtle)',
  borderRadius: 8,
  color: 'var(--color-text-primary)',
  fontSize: 13,
  fontFamily: "'Geist Sans', sans-serif",
  outline: 'none',
  transition: 'border-color 150ms ease',
  boxSizing: 'border-box',
};

const selectStyles = {
  ...inputStyles,
  cursor: 'pointer',
  appearance: 'none',
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%238494a7' viewBox='0 0 16 16'%3E%3Cpath d='M8 11L3 6h10z'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 12px center',
  paddingRight: 32,
};

function FormField({ label, required, children }) {
  return (
    <div>
      <label style={{
        display: 'block',
        fontSize: 11,
        fontWeight: 500,
        color: 'var(--color-text-tertiary)',
        letterSpacing: '0.5px',
        marginBottom: 6,
        fontFamily: "'Geist Sans', sans-serif",
      }}>
        {label}
        {required && <span style={{ color: '#ef4444', marginLeft: 3 }}>*</span>}
      </label>
      {children}
    </div>
  );
}

export default function AddLeadModal({ isOpen, onClose }) {
  const [visible, setVisible] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const createLead = useLeadStore((s) => s.createLead);
  const businessNameRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setForm({ ...defaultForm });
      requestAnimationFrame(() => setVisible(true));
      setTimeout(() => businessNameRef.current?.focus(), 200);
    } else {
      setVisible(false);
    }
  }, [isOpen]);

  const updateField = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!form.business_name.trim()) return;
    await createLead(form);
    setForm({ ...defaultForm });
    onClose();
  };

  const canSubmit = form.business_name.trim().length > 0;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(4px)',
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: visible ? 1 : 0,
        transition: 'opacity 150ms ease',
        pointerEvents: isOpen ? 'auto' : 'none',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 480,
          maxHeight: '80vh',
          overflowY: 'auto',
          background: 'var(--color-bg-surface)',
          border: '1px solid var(--color-border-subtle)',
          borderRadius: 12,
          transform: visible ? 'scale(1)' : 'scale(0.97)',
          opacity: visible ? 1 : 0,
          transition: 'transform 150ms ease, opacity 150ms ease',
        }}
      >
        {/* Header */}
        <div style={{
          padding: 20,
          borderBottom: '1px solid var(--color-border-subtle)',
        }}>
          <h2 style={{
            margin: 0,
            fontSize: 16,
            fontWeight: 600,
            fontFamily: "'Geist Sans', sans-serif",
            color: 'var(--color-text-primary)',
          }}>
            Add New Lead
          </h2>
        </div>

        {/* Form body */}
        <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField label="Business Name" required>
            <input
              ref={businessNameRef}
              type="text"
              value={form.business_name}
              onChange={(e) => updateField('business_name', e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && canSubmit) handleSubmit(); }}
              placeholder="e.g. Riverside Coffee"
              style={inputStyles}
              onFocus={(e) => e.target.style.borderColor = 'var(--color-border-strong)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--color-border-subtle)'}
            />
          </FormField>

          <FormField label="Contact Name">
            <input
              type="text"
              value={form.contact_name}
              onChange={(e) => updateField('contact_name', e.target.value)}
              placeholder="Full name"
              style={inputStyles}
              onFocus={(e) => e.target.style.borderColor = 'var(--color-border-strong)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--color-border-subtle)'}
            />
          </FormField>

          <FormField label="Email">
            <input
              type="email"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="email@example.com"
              style={inputStyles}
              onFocus={(e) => e.target.style.borderColor = 'var(--color-border-strong)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--color-border-subtle)'}
            />
          </FormField>

          <FormField label="Phone">
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              placeholder="(555) 555-5555"
              style={inputStyles}
              onFocus={(e) => e.target.style.borderColor = 'var(--color-border-strong)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--color-border-subtle)'}
            />
          </FormField>

          <FormField label="Website">
            <input
              type="text"
              value={form.website}
              onChange={(e) => updateField('website', e.target.value)}
              placeholder="https://example.com"
              style={inputStyles}
              onFocus={(e) => e.target.style.borderColor = 'var(--color-border-strong)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--color-border-subtle)'}
            />
          </FormField>

          <FormField label="Location">
            <input
              type="text"
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
              placeholder="City, State"
              style={inputStyles}
              onFocus={(e) => e.target.style.borderColor = 'var(--color-border-strong)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--color-border-subtle)'}
            />
          </FormField>

          {/* Status + Priority side by side */}
          <div style={{ display: 'flex', gap: 8 }}>
            <FormField label="Status">
              <select
                value={form.status}
                onChange={(e) => updateField('status', e.target.value)}
                style={selectStyles}
              >
                {getStatuses().map(s => (
                  <option key={s} value={s}>{getStatusLabels()[s]}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Priority">
              <select
                value={form.priority}
                onChange={(e) => updateField('priority', e.target.value)}
                style={selectStyles}
              >
                {PRIORITIES.map(p => (
                  <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField label="Notes">
            <textarea
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              rows={3}
              placeholder="Any initial notes..."
              style={{ ...inputStyles, resize: 'vertical' }}
              onFocus={(e) => e.target.style.borderColor = 'var(--color-border-strong)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--color-border-subtle)'}
            />
          </FormField>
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
            onClick={onClose}
            style={{
              background: 'none',
              border: '1px solid var(--color-border-subtle)',
              borderRadius: 6,
              padding: '8px 16px',
              fontSize: 12,
              fontFamily: "'Geist Sans', sans-serif",
              color: 'var(--color-text-secondary)',
              cursor: 'pointer',
              transition: 'background 150ms',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-bg-elevated)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            style={{
              background: 'var(--color-accent)',
              color: '#06090f',
              border: 'none',
              borderRadius: 6,
              padding: '8px 16px',
              fontSize: 12,
              fontFamily: "'Geist Sans', sans-serif",
              fontWeight: 600,
              cursor: canSubmit ? 'pointer' : 'not-allowed',
              opacity: canSubmit ? 1 : 0.4,
              pointerEvents: canSubmit ? 'auto' : 'none',
              transition: 'background 150ms',
            }}
            onMouseEnter={(e) => { if (canSubmit) e.currentTarget.style.background = 'var(--color-accent-hover)'; }}
            onMouseLeave={(e) => { if (canSubmit) e.currentTarget.style.background = 'var(--color-accent)'; }}
          >
            Add Lead
          </button>
        </div>
      </div>
    </div>
  );
}
