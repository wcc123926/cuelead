import { useLeadStore } from '../../stores/leadStore';

const isMac = navigator.platform.toUpperCase().includes('MAC');
import { LayoutGrid, Clock, BarChart3, Settings } from 'lucide-react';
import { getStatuses, getStatusLabels, getStatusColors, PRIORITIES, PRIORITY_LABELS, PRIORITY_COLORS } from '../../lib/constants';

const navItems = [
  { id: 'leads', label: 'Leads', icon: LayoutGrid },
  { id: 'followups', label: 'Follow-ups', icon: Clock },
  { id: 'stats', label: 'Stats', icon: BarChart3 },
];

export default function Sidebar() {
  const { currentView, setView, leadCounts, priorityCounts, filters, updateFilters, overdueCount } = useLeadStore();

  return (
    <aside
      className="flex flex-col h-full bg-bg-surface border-r border-border-subtle overflow-hidden shrink-0"
      style={{ width: 220 }}
    >
      {/* Spacer for overlay title bar (macOS only) */}
      {isMac && <div style={{ height: 28, flexShrink: 0 }} />}

      {/* Zone 1: App Header */}
      <div className="flex items-baseline gap-0 px-3 pb-2" style={{ minHeight: 52 }}>
        <span className="text-[18px] font-bold text-accent">Cue</span>
        <span className="text-[18px] font-bold text-text-primary">lead</span>
      </div>

      {/* Prospect count */}
      <div className="px-3 pb-3">
        <span className="text-[11px] text-text-tertiary">{leadCounts.total || 0} prospects</span>
      </div>

      {/* Zone 2: Navigation Items */}
      <nav className="flex flex-col gap-0.5 px-2">
        {navItems.map(({ id, label, icon: Icon }) => {
          const isActive = currentView === id;
          const showBadge = id === 'followups' && overdueCount > 0;
          return (
            <button
              key={id}
              onClick={() => setView(id)}
              className={`
                flex items-center gap-2.5 w-full rounded-md cursor-pointer border-0 px-3
                ${isActive
                  ? 'bg-accent-muted text-accent'
                  : 'text-text-secondary hover:bg-bg-elevated hover:text-text-primary'
                }
              `}
              style={{
                height: 36,
                fontSize: 13,
                fontFamily: "'Geist Sans', sans-serif",
                transition: 'background 100ms, color 100ms',
                borderLeft: isActive ? '2px solid var(--color-accent)' : '2px solid transparent',
                background: isActive ? 'var(--color-accent-muted)' : undefined,
              }}
            >
              <Icon size={18} className="shrink-0" />
              <span style={{ flex: 1, textAlign: 'left' }}>{label}</span>
              {showBadge && (
                <span style={{
                  minWidth: 18,
                  height: 18,
                  borderRadius: 9,
                  background: '#ef4444',
                  color: '#fff',
                  fontSize: 10,
                  fontWeight: 700,
                  fontFamily: "'Geist Sans', sans-serif",
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 5px',
                }}>
                  {overdueCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Divider */}
      <div className="mx-3 my-3 border-t border-border-subtle" />

      {/* Zone 3: Filters */}
        <div className="px-3 flex flex-col gap-4 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 340px)' }}>
          {/* Status filters */}
          <div>
            <span
              className="text-text-tertiary uppercase block mb-2"
              style={{ fontSize: 10, letterSpacing: '1px', fontFamily: "'Geist Sans', sans-serif" }}
            >
              Status
            </span>
            <div className="flex flex-col gap-0.5">
              <FilterPill
                label="All"
                count={leadCounts.total || 0}
                active={filters.status === 'all'}
                disabled={currentView !== 'leads'}
                onClick={() => updateFilters({ status: 'all' })}
                dotColor={null}
              />
              {getStatuses().map((s) => (
                <FilterPill
                  key={s}
                  label={getStatusLabels()[s]}
                  count={leadCounts[s] || 0}
                  active={filters.status === s}
                  disabled={currentView !== 'leads'}
                  onClick={() => updateFilters({ status: filters.status === s ? 'all' : s })}
                  dotColor={getStatusColors()[s]?.color}
                />
              ))}
            </div>
          </div>

          {/* Priority filters */}
          <div>
            <span
              className="text-text-tertiary uppercase block mb-2"
              style={{ fontSize: 10, letterSpacing: '1px', fontFamily: "'Geist Sans', sans-serif" }}
            >
              Priority
            </span>
            <div className="flex flex-col gap-0.5">
              <FilterPill
                label="All"
                count={Object.values(priorityCounts).reduce((a, b) => a + b, 0)}
                active={filters.priority === 'all'}
                disabled={currentView !== 'leads'}
                onClick={() => updateFilters({ priority: 'all' })}
                dotColor={null}
              />
              {PRIORITIES.map((p) => (
                <FilterPill
                  key={p}
                  label={PRIORITY_LABELS[p]}
                  count={priorityCounts[p] || 0}
                  active={filters.priority === p}
                  disabled={currentView !== 'leads'}
                  onClick={() => updateFilters({ priority: filters.priority === p ? 'all' : p })}
                  dotColor={PRIORITY_COLORS[p].dot}
                />
              ))}
            </div>
          </div>
        </div>

      {/* Spacer to push bottom section down */}
      <div className="flex-1" />

      {/* Zone 4: Bottom Section */}
      <div className="px-2 pb-3">
        <button
          onClick={() => setView('settings')}
          className={`
            flex items-center gap-2 w-full rounded-md border-0 cursor-pointer bg-transparent px-3
            ${currentView === 'settings'
              ? 'text-accent'
              : 'text-text-tertiary hover:text-text-secondary hover:bg-bg-elevated'
            }
          `}
          style={{
            height: 36,
            fontSize: 12,
            fontFamily: "'Geist Sans', sans-serif",
            transition: 'background 100ms, color 100ms',
          }}
        >
          <Settings size={16} className="shrink-0" />
          <span>Settings</span>
        </button>
        <div className="text-center mt-2">
          <span className="text-text-tertiary" style={{ fontSize: 10 }}>v1.0.0</span>
        </div>
      </div>
    </aside>
  );
}

function FilterPill({ label, count, active, disabled, onClick, dotColor }) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      className="flex items-center gap-2 w-full rounded-md border-0 cursor-pointer"
      style={{
        padding: '5px 8px',
        fontSize: 12,
        fontFamily: "'Geist Sans', sans-serif",
        background: active ? 'var(--color-bg-elevated)' : 'transparent',
        color: disabled ? 'var(--color-text-tertiary)' : active ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? 'default' : 'pointer',
        transition: 'background 100ms, color 100ms',
      }}
    >
      {dotColor && (
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: dotColor,
            flexShrink: 0,
          }}
        />
      )}
      <span className="flex-1 text-left">{label}</span>
      <span
        style={{
          fontSize: 10,
          fontFamily: "'Geist Sans', sans-serif",
          color: 'var(--color-text-tertiary)',
        }}
      >
        {count}
      </span>
    </button>
  );
}
