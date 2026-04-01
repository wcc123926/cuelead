import { useState } from 'react';
import { Check } from 'lucide-react';

function reminderDateDisplay(remindAt, urgency) {
  const date = new Date(remindAt + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.round((date - today) / 86400000);
  const formatted = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  if (diffDays === 0) return { text: 'Today', overdueText: null };
  if (diffDays === 1) return { text: `${formatted} · Tomorrow`, overdueText: null };
  if (diffDays > 1) return { text: `${formatted} · In ${diffDays} days`, overdueText: null };
  if (diffDays === -1) return { text: `${formatted} · `, overdueText: '1 day overdue' };
  return { text: `${formatted} · `, overdueText: `${Math.abs(diffDays)} days overdue` };
}

const BORDER_COLORS = {
  overdue: '#ef4444',
  today: 'var(--color-accent)',
  upcoming: 'var(--color-border-strong)',
};

export default function ReminderCard({ reminder, urgency, onComplete, onNavigate }) {
  const [completing, setCompleting] = useState(false);
  const { text, overdueText } = reminderDateDisplay(reminder.remind_at, urgency);

  const handleComplete = () => {
    setCompleting(true);
    setTimeout(() => onComplete(reminder.id), 300);
  };

  return (
    <div
      style={{
        background: 'var(--color-bg-elevated)',
        borderRadius: 8,
        padding: 14,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        borderLeft: `3px solid ${BORDER_COLORS[urgency]}`,
        opacity: completing ? 0 : 1,
        transform: completing ? 'translateX(8px)' : 'translateX(0)',
        transition: 'opacity 300ms ease, transform 300ms ease',
      }}
    >
      {/* Left content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          onClick={onNavigate}
          style={{
            fontSize: 13,
            fontFamily: "'Geist Sans', sans-serif",
            fontWeight: 500,
            color: 'var(--color-text-primary)',
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--color-accent)';
            e.currentTarget.style.textDecoration = 'underline';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--color-text-primary)';
            e.currentTarget.style.textDecoration = 'none';
          }}
        >
          {reminder.business_name}
        </div>
        {reminder.message && (
          <div style={{
            fontSize: 12,
            color: 'var(--color-text-secondary)',
            marginTop: 4,
            lineHeight: 1.4,
          }}>
            {reminder.message}
          </div>
        )}
        <div style={{
          fontSize: 11,
          fontFamily: "'Geist Sans', sans-serif",
          color: 'var(--color-text-tertiary)',
          marginTop: 6,
        }}>
          {text}
          {overdueText && (
            <span style={{ color: '#ef4444' }}>{overdueText}</span>
          )}
        </div>
      </div>

      {/* Mark Done button */}
      <button
        onClick={handleComplete}
        title="Mark Done"
        style={{
          width: 28,
          height: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'none',
          border: '1px solid var(--color-border-subtle)',
          borderRadius: 6,
          color: 'var(--color-text-tertiary)',
          cursor: 'pointer',
          flexShrink: 0,
          marginLeft: 12,
          transition: 'background 100ms, color 100ms, border-color 100ms',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'var(--color-accent-muted)';
          e.currentTarget.style.color = 'var(--color-accent)';
          e.currentTarget.style.borderColor = 'var(--color-accent)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'none';
          e.currentTarget.style.color = 'var(--color-text-tertiary)';
          e.currentTarget.style.borderColor = 'var(--color-border-subtle)';
        }}
      >
        <Check size={16} />
      </button>
    </div>
  );
}
