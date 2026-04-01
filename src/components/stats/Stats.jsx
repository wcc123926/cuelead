import { useLeadStore } from '../../stores/leadStore';
import { getStatuses, getStatusLabels, getStatusColors, getPipelineStages } from '../../lib/constants';

function StatCard({ label, children, fullWidth = false }) {
  return (
    <div style={{
      background: 'var(--color-bg-elevated)',
      borderRadius: 8,
      padding: 20,
      gridColumn: fullWidth ? '1 / -1' : undefined,
    }}>
      <div style={{
        fontSize: 10,
        fontWeight: 600,
        letterSpacing: '1px',
        textTransform: 'uppercase',
        color: 'var(--color-text-tertiary)',
        fontFamily: "'Geist Sans', sans-serif",
        marginBottom: 12,
      }}>
        {label}
      </div>
      {children}
    </div>
  );
}

function PipelineBreakdown({ statusCounts }) {
  const total = statusCounts.total || 1;
  const STATUSES = getStatuses();
  const STATUS_LABELS = getStatusLabels();
  const STATUS_COLORS = getStatusColors();
  const segments = STATUSES.filter(s => (statusCounts[s] || 0) > 0);

  return (
    <StatCard label="Pipeline Breakdown" fullWidth>
      <div style={{
        height: 32,
        borderRadius: 6,
        overflow: 'hidden',
        display: 'flex',
        background: 'var(--color-bg-base)',
      }}>
        {segments.map(status => (
          <div
            key={status}
            style={{
              flexBasis: `${((statusCounts[status] || 0) / total) * 100}%`,
              background: STATUS_COLORS[status].color,
              minWidth: 2,
              transition: 'flex-basis 300ms ease',
            }}
          />
        ))}
      </div>

      <div style={{
        marginTop: 14,
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px 20px',
      }}>
        {STATUSES.map(status => (
          <div key={status} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{
              width: 8, height: 8, borderRadius: '50%',
              background: STATUS_COLORS[status].color,
              flexShrink: 0,
            }} />
            <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
              {STATUS_LABELS[status]}
            </span>
            <span style={{
              fontSize: 12,
              fontFamily: "'Geist Sans', sans-serif",
              color: 'var(--color-text-tertiary)',
            }}>
              ({statusCounts[status] || 0})
            </span>
          </div>
        ))}
      </div>
    </StatCard>
  );
}

function MetricCard({ label, value, unit, subtitle }) {
  return (
    <StatCard label={label}>
      <div style={{
        fontSize: 28,
        fontWeight: 700,
        fontFamily: "'Geist Sans', sans-serif",
        color: 'var(--color-text-primary)',
        lineHeight: 1,
      }}>
        {value}{unit && <span style={{ fontSize: 18, fontWeight: 500, marginLeft: 2 }}>{unit}</span>}
      </div>
      {subtitle && (
        <div style={{
          fontSize: 12,
          color: 'var(--color-text-tertiary)',
          marginTop: 6,
        }}>
          {subtitle}
        </div>
      )}
    </StatCard>
  );
}

function ConversionFunnel({ statusCounts }) {
  const pipelineStages = getPipelineStages();
  const STATUS_COLORS = getStatusColors();
  // Use all non-terminal stages + the first terminal stage (e.g. "won") for the funnel
  const nonTerminal = pipelineStages.filter((s) => !s.is_terminal);
  const firstTerminal = pipelineStages.find((s) => s.is_terminal && s.key !== 'lost');
  const stages = [...nonTerminal, ...(firstTerminal ? [firstTerminal] : [])].map((s) => ({
    key: s.key,
    label: s.label,
  }));

  if (stages.length === 0) return null;

  const maxCount = Math.max(...stages.map(s => statusCounts[s.key] || 0), 1);
  const firstCount = Math.max(statusCounts[stages[0].key] || 1, 1);

  return (
    <StatCard label="Conversion Funnel" fullWidth>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {stages.map((stage, i) => {
          const count = statusCounts[stage.key] || 0;
          const prevCount = i > 0 ? (statusCounts[stages[i - 1].key] || 0) : count;
          const pctOfFirst = Math.round((count / firstCount) * 100);
          const dropOff = i > 0 && prevCount > 0 ? Math.round(((prevCount - count) / prevCount) * 100) : 0;
          const barWidth = `${(count / maxCount) * 100}%`;
          const color = STATUS_COLORS[stage.key]?.color || '#64748b';

          return (
            <div key={stage.key}>
              {i > 0 && (
                <div style={{
                  fontSize: 10,
                  fontFamily: "'Geist Sans', sans-serif",
                  color: 'var(--color-text-tertiary)',
                  padding: '2px 0 2px 80px',
                }}>
                  ↓ {dropOff > 0 ? `-${dropOff}%` : '0%'}
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 80,
                  flexShrink: 0,
                  fontSize: 12,
                  fontWeight: 500,
                  color: color,
                }}>
                  {stage.label} ({count})
                </div>

                <div style={{
                  flex: 1,
                  height: 24,
                  background: 'var(--color-bg-base)',
                  borderRadius: 4,
                  overflow: 'hidden',
                }}>
                  <div style={{
                    height: '100%',
                    width: barWidth,
                    background: color,
                    opacity: 0.35,
                    borderRadius: 4,
                    transition: 'width 300ms ease',
                    minWidth: count > 0 ? 4 : 0,
                  }} />
                </div>

                <div style={{
                  width: 40,
                  flexShrink: 0,
                  fontSize: 12,
                  fontFamily: "'Geist Sans', sans-serif",
                  color: 'var(--color-text-tertiary)',
                  textAlign: 'right',
                }}>
                  {pctOfFirst}%
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </StatCard>
  );
}

function getLast8Weeks() {
  const weeks = [];
  const now = new Date();
  for (let i = 7; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i * 7);
    const year = d.getFullYear();
    const startOfYear = new Date(year, 0, 1);
    const weekNum = Math.ceil(((d - startOfYear) / 86400000 + startOfYear.getDay() + 1) / 7);
    weeks.push({
      key: `${year}-${String(weekNum).padStart(2, '0')}`,
      label: `W${weekNum}`,
    });
  }
  return weeks;
}

function WeeklyActivity({ weeklyActivity }) {
  const weeks = getLast8Weeks();
  const activityMap = {};
  for (const row of weeklyActivity) {
    activityMap[row.week] = row.count;
  }
  const bars = weeks.map(w => ({ ...w, count: activityMap[w.key] || 0 }));
  const maxCount = Math.max(...bars.map(b => b.count), 1);
  const maxHeight = 120;

  return (
    <StatCard label="Weekly Activity" fullWidth>
      <div style={{
        display: 'flex',
        alignItems: 'flex-end',
        gap: 8,
        height: maxHeight + 20,
        paddingTop: 20,
      }}>
        {bars.map((bar) => {
          const barHeight = bar.count > 0
            ? Math.max((bar.count / maxCount) * maxHeight, 4)
            : 0;

          return (
            <div
              key={bar.key}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
              }}
            >
              {bar.count > 0 && (
                <span style={{
                  fontSize: 11,
                  fontFamily: "'Geist Sans', sans-serif",
                  color: 'var(--color-text-tertiary)',
                  marginBottom: 4,
                }}>
                  {bar.count}
                </span>
              )}

              <div style={{
                width: '100%',
                maxWidth: 48,
                height: barHeight,
                background: bar.count > 0 ? 'var(--color-accent)' : 'transparent',
                opacity: 0.6,
                borderRadius: '4px 4px 0 0',
                transition: 'height 300ms ease',
              }} />
            </div>
          );
        })}
      </div>

      <div style={{
        display: 'flex',
        gap: 8,
        borderTop: '1px solid var(--color-border-subtle)',
        paddingTop: 8,
      }}>
        {bars.map(bar => (
          <div key={bar.key} style={{ flex: 1, textAlign: 'center' }}>
            <span style={{
              fontSize: 10,
              fontFamily: "'Geist Sans', sans-serif",
              color: 'var(--color-text-tertiary)',
            }}>
              {bar.label}
            </span>
          </div>
        ))}
      </div>
    </StatCard>
  );
}

export default function Stats() {
  const stats = useLeadStore((s) => s.stats);

  if (!stats) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--color-text-tertiary)',
        fontSize: 13,
      }}>
        Loading stats...
      </div>
    );
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: 16,
      padding: 16,
      overflowY: 'auto',
      flex: 1,
    }}>
      <PipelineBreakdown statusCounts={stats.statusCounts} />

      <MetricCard
        label="Total Leads"
        value={stats.totalLeads}
        subtitle="In your pipeline"
      />
      <MetricCard
        label="Response Rate"
        value={stats.responseRate}
        unit="%"
        subtitle="Responded / (Emailed + Followed Up)"
      />
      <MetricCard
        label="Win Rate"
        value={stats.winRate}
        unit="%"
        subtitle="Won / total engaged leads"
      />
      <MetricCard
        label="Avg Days to Close"
        value={stats.avgDaysToClose > 0 ? stats.avgDaysToClose : '—'}
        unit={stats.avgDaysToClose > 0 ? ' days' : ''}
        subtitle="From first contact to won"
      />

      <ConversionFunnel statusCounts={stats.statusCounts} />
      <WeeklyActivity weeklyActivity={stats.weeklyActivity} />
    </div>
  );
}
