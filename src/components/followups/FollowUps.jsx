import { useEffect } from 'react';
import { CheckCircle } from 'lucide-react';
import { useLeadStore } from '../../stores/leadStore';
import ReminderCard from './ReminderCard';

function FollowUpSection({ label, count, urgency, reminders, onComplete, onNavigate }) {
  const isOverdue = urgency === 'overdue';

  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
        padding: '0 16px',
      }}>
        <span style={{
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: '1px',
          textTransform: 'uppercase',
          fontFamily: "'Geist Sans', sans-serif",
          color: isOverdue ? '#ef4444' : 'var(--color-text-tertiary)',
        }}>
          {label}
        </span>
        <span style={{
          fontSize: 10,
          fontWeight: 600,
          fontFamily: "'Geist Sans', sans-serif",
          color: isOverdue ? '#ef4444' : 'var(--color-text-tertiary)',
          background: isOverdue ? '#ef44441f' : 'var(--color-bg-elevated)',
          padding: '2px 6px',
          borderRadius: 4,
        }}>
          {count}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '0 16px' }}>
        {reminders.length > 0 ? (
          reminders.map((r) => (
            <ReminderCard
              key={r.id}
              reminder={r}
              urgency={urgency}
              onComplete={onComplete}
              onNavigate={() => onNavigate(r.lead_id)}
            />
          ))
        ) : (
          <div style={{
            fontSize: 12,
            fontStyle: 'italic',
            color: 'var(--color-text-tertiary)',
            padding: '8px 0',
          }}>
            Nothing here
          </div>
        )}
      </div>
    </div>
  );
}

export default function FollowUps() {
  const { followUps, fetchFollowUps, completeReminderAndRefresh, setView, selectLead } = useLeadStore();

  useEffect(() => {
    fetchFollowUps();
  }, []);

  const handleNavigate = (leadId) => {
    setView('leads');
    selectLead(leadId);
  };

  const totalCount = followUps.overdue.length + followUps.today.length + followUps.upcoming.length;

  if (totalCount === 0) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px 20px',
        gap: 8,
        flex: 1,
      }}>
        <CheckCircle size={32} style={{ color: 'var(--color-text-tertiary)' }} />
        <span style={{ fontSize: 16, color: 'var(--color-text-secondary)' }}>
          You're all caught up
        </span>
        <span style={{ fontSize: 13, color: 'var(--color-text-tertiary)' }}>
          No pending follow-ups
        </span>
      </div>
    );
  }

  return (
    <div style={{ overflowY: 'auto', flex: 1, paddingTop: 16, paddingBottom: 16 }}>
      <FollowUpSection
        label="Overdue"
        count={followUps.overdue.length}
        urgency="overdue"
        reminders={followUps.overdue}
        onComplete={completeReminderAndRefresh}
        onNavigate={handleNavigate}
      />
      <FollowUpSection
        label="Today"
        count={followUps.today.length}
        urgency="today"
        reminders={followUps.today}
        onComplete={completeReminderAndRefresh}
        onNavigate={handleNavigate}
      />
      <FollowUpSection
        label="Upcoming"
        count={followUps.upcoming.length}
        urgency="upcoming"
        reminders={followUps.upcoming}
        onComplete={completeReminderAndRefresh}
        onNavigate={handleNavigate}
      />
    </div>
  );
}
