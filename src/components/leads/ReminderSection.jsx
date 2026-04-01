import { useState } from 'react';
import { Plus, Check } from 'lucide-react';
import * as queries from '../../db/queries';
import { useLeadStore } from '../../stores/leadStore';
import { formatReminderDate } from '../../lib/utils';

function reminderBorderColor(remindAt) {
  if (!remindAt) return 'var(--color-border-strong)';
  const date = new Date(remindAt + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.floor((date - today) / 86400000);
  if (diff < 0) return '#ef4444';
  if (diff === 0) return 'var(--color-accent)';
  return 'var(--color-border-strong)';
}

export default function ReminderSection({ leadId, reminders, onRefresh }) {
  const fetchLeads = useLeadStore((s) => s.fetchLeads);
  const [showForm, setShowForm] = useState(false);
  const [date, setDate] = useState('');
  const [message, setMessage] = useState('');
  const [completedReminders, setCompletedReminders] = useState([]);
  const [showCompleted, setShowCompleted] = useState(false);
  const [completedLoaded, setCompletedLoaded] = useState(false);
  const [fadingIds, setFadingIds] = useState(new Set());

  const handleSave = async () => {
    if (!date) return;
    await queries.createReminder({ lead_id: leadId, remind_at: date, message });
    setShowForm(false);
    setDate('');
    setMessage('');
    onRefresh();
    fetchLeads();
  };

  const handleCancel = () => {
    setShowForm(false);
    setDate('');
    setMessage('');
  };

  const handleComplete = async (id) => {
    setFadingIds((prev) => new Set(prev).add(id));
    setTimeout(async () => {
      await queries.completeReminder(id);
      setFadingIds((prev) => { const s = new Set(prev); s.delete(id); return s; });
      onRefresh();
      fetchLeads();
      // Refresh completed list if visible
      if (showCompleted) {
        const completed = await queries.getReminders({ leadId, completed: true });
        setCompletedReminders(completed);
      }
    }, 300);
  };

  const toggleCompleted = async () => {
    if (!completedLoaded) {
      const completed = await queries.getReminders({ leadId, completed: true });
      setCompletedReminders(completed);
      setCompletedLoaded(true);
    }
    setShowCompleted((p) => !p);
  };

  const activeReminders = reminders.filter((r) => !fadingIds.has(r.id));

  return (
    <div>
      {/* Add Reminder button */}
      <button
        onClick={() => setShowForm((p) => !p)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          color: 'var(--color-accent)',
          background: 'none',
          border: '1px solid var(--color-border-subtle)',
          borderRadius: 6,
          padding: '6px 12px',
          fontSize: 12,
          fontFamily: "'Geist Sans', sans-serif",
          cursor: 'pointer',
          transition: 'background 100ms',
        }}
        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-accent-muted)'}
        onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
      >
        <Plus size={14} />
        Add Reminder
      </button>

      {/* Inline add form */}
      {showForm && (
        <div style={{
          background: 'var(--color-bg-elevated)',
          borderRadius: 8,
          padding: 14,
          margin: '12px 0',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{
              background: 'var(--color-bg-surface)',
              border: '1px solid var(--color-border-subtle)',
              borderRadius: 20,
              padding: '7px 14px',
              fontSize: 13,
              fontFamily: "'Geist Sans', sans-serif",
              color: 'var(--color-text-secondary)',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
          <input
            type="text"
            placeholder="Message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            style={{
              background: 'var(--color-bg-surface)',
              border: '1px solid var(--color-border-subtle)',
              borderRadius: 10,
              padding: '8px 12px',
              fontSize: 13,
              fontFamily: "'Geist Sans', sans-serif",
              color: 'var(--color-text-secondary)',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button
              onClick={handleCancel}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-text-secondary)',
                fontSize: 12,
                fontFamily: "'Geist Sans', sans-serif",
                cursor: 'pointer',
                padding: '6px 12px',
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              style={{
                background: 'var(--color-accent)',
                color: '#fff',
                border: 'none',
                borderRadius: 20,
                padding: '7px 16px',
                fontSize: 12,
                fontWeight: 600,
                fontFamily: "'Geist Sans', sans-serif",
                cursor: 'pointer',
              }}
            >
              Save
            </button>
          </div>
        </div>
      )}

      {/* Active reminders */}
      {activeReminders.length === 0 && !showForm ? (
        <div style={{
          padding: '32px 0',
          textAlign: 'center',
          color: 'var(--color-text-tertiary)',
          fontSize: 13,
          fontStyle: 'italic',
        }}>
          No reminders
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
          {reminders.map((r) => {
            const isFading = fadingIds.has(r.id);
            return (
              <div
                key={r.id}
                style={{
                  background: 'var(--color-bg-elevated)',
                  borderRadius: 8,
                  padding: '12px 14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  borderLeft: `2px solid ${reminderBorderColor(r.remind_at)}`,
                  opacity: isFading ? 0 : 1,
                  transition: 'opacity 300ms ease',
                }}
              >
                <div>
                  <div style={{
                    fontSize: 11,
                    fontFamily: "'Geist Sans', sans-serif",
                    color: 'var(--color-text-tertiary)',
                  }}>
                    {formatReminderDate(r.remind_at)}
                  </div>
                  {r.message && (
                    <div style={{
                      fontSize: 12,
                      color: 'var(--color-text-secondary)',
                      marginTop: 2,
                    }}>
                      {r.message}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => handleComplete(r.id)}
                  title="Mark Done"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-text-tertiary)',
                    cursor: 'pointer',
                    padding: 4,
                    borderRadius: 4,
                    display: 'flex',
                    transition: 'color 100ms',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-accent)'}
                  onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-tertiary)'}
                >
                  <Check size={16} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Completed reminders toggle */}
      {(completedReminders.length > 0 || completedLoaded) && (
        <div style={{ marginTop: 16 }}>
          <button
            onClick={toggleCompleted}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-text-tertiary)',
              fontSize: 11,
              fontFamily: "'Geist Sans', sans-serif",
              cursor: 'pointer',
              padding: 0,
            }}
          >
            {showCompleted ? 'Hide' : 'Show'} completed ({completedReminders.length})
          </button>

          {showCompleted && completedReminders.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
              {completedReminders.map((r) => (
                <div
                  key={r.id}
                  style={{
                    background: 'var(--color-bg-elevated)',
                    borderRadius: 8,
                    padding: '12px 14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    borderLeft: '2px solid var(--color-border-strong)',
                    opacity: 0.5,
                  }}
                >
                  <div>
                    <div style={{
                      fontSize: 11,
                      fontFamily: "'Geist Sans', sans-serif",
                      color: 'var(--color-text-tertiary)',
                    }}>
                      {formatReminderDate(r.remind_at)}
                    </div>
                    {r.message && (
                      <div style={{
                        fontSize: 12,
                        color: 'var(--color-text-secondary)',
                        marginTop: 2,
                        textDecoration: 'line-through',
                      }}>
                        {r.message}
                      </div>
                    )}
                  </div>
                  <span style={{ color: 'var(--color-text-tertiary)', padding: 4, display: 'flex' }}>
                    <Check size={16} />
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
