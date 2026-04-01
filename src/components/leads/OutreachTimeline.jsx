import { useState } from 'react';
import { Plus } from 'lucide-react';
import * as queries from '../../db/queries';
import { useLeadStore } from '../../stores/leadStore';
import { relativeTime } from '../../lib/utils';
import { EVENT_TYPES, EVENT_TYPE_LABELS } from '../../lib/constants';

const EVENT_DOT_COLORS = {
  email_sent: '#06b6d4',
  follow_up: '#84cc16',
  phone_call: '#f59e0b',
  response_received: '#a855f7',
  meeting: '#22c55e',
  note: '#64748b',
};

export default function OutreachTimeline({ leadId, events, onRefresh }) {
  const fetchLeads = useLeadStore((s) => s.fetchLeads);
  const [showForm, setShowForm] = useState(false);
  const [eventType, setEventType] = useState('email_sent');
  const [description, setDescription] = useState('');

  const handleSave = async () => {
    if (!eventType) return;
    await queries.createOutreachEvent({ lead_id: leadId, event_type: eventType, description });
    setShowForm(false);
    setEventType('email_sent');
    setDescription('');
    onRefresh();
    fetchLeads();
  };

  const handleCancel = () => {
    setShowForm(false);
    setEventType('email_sent');
    setDescription('');
  };

  return (
    <div>
      {/* Log Activity button */}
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
        Log Activity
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
          <select
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            style={{
              background: 'var(--color-bg-surface)',
              border: '1px solid var(--color-border-subtle)',
              borderRadius: 20,
              padding: '7px 14px',
              fontSize: 13,
              fontFamily: "'Geist Sans', sans-serif",
              color: 'var(--color-text-secondary)',
              outline: 'none',
              appearance: 'none',
              WebkitAppearance: 'none',
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1L5 5L9 1' stroke='%236b7280' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 12px center',
              paddingRight: 32,
              boxSizing: 'border-box',
            }}
          >
            {EVENT_TYPES.map((t) => (
              <option key={t} value={t}>{EVENT_TYPE_LABELS[t]}</option>
            ))}
          </select>
          <textarea
            rows={2}
            placeholder="Description..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{
              background: 'var(--color-bg-surface)',
              border: '1px solid var(--color-border-subtle)',
              borderRadius: 10,
              padding: '8px 12px',
              fontSize: 13,
              fontFamily: "'Geist Sans', sans-serif",
              color: 'var(--color-text-secondary)',
              resize: 'vertical',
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

      {/* Timeline */}
      {events.length === 0 ? (
        <div style={{
          padding: '32px 0',
          textAlign: 'center',
          color: 'var(--color-text-tertiary)',
          fontSize: 13,
          fontStyle: 'italic',
        }}>
          No activity logged yet
        </div>
      ) : (
        <div style={{ position: 'relative', marginTop: 16 }}>
          {/* Vertical line */}
          <div style={{
            position: 'absolute',
            left: 11,
            top: 4,
            bottom: 4,
            width: 2,
            background: 'var(--color-border-subtle)',
          }} />

          {events.map((event) => {
            const dotColor = EVENT_DOT_COLORS[event.event_type] || '#64748b';
            return (
              <div key={event.id} style={{ display: 'flex', paddingBottom: 16, position: 'relative' }}>
                {/* Dot */}
                <div style={{
                  width: 24,
                  flexShrink: 0,
                  display: 'flex',
                  justifyContent: 'center',
                  paddingTop: 2,
                }}>
                  <span style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: dotColor,
                    zIndex: 1,
                  }} />
                </div>

                {/* Content */}
                <div style={{ paddingLeft: 4, flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: 11,
                    fontWeight: 600,
                    fontFamily: "'Geist Sans', sans-serif",
                    color: dotColor,
                  }}>
                    {EVENT_TYPE_LABELS[event.event_type] || event.event_type}
                  </div>
                  {event.description && (
                    <div style={{
                      fontSize: 12,
                      color: 'var(--color-text-secondary)',
                      marginTop: 2,
                      lineHeight: 1.4,
                    }}>
                      {event.description}
                    </div>
                  )}
                  <div style={{
                    fontSize: 11,
                    color: 'var(--color-text-tertiary)',
                    marginTop: 4,
                    fontFamily: "'Geist Sans', sans-serif",
                  }}>
                    {relativeTime(event.created_at)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
