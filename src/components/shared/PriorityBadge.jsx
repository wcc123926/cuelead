import { PRIORITY_LABELS, PRIORITY_COLORS } from '../../lib/constants';

export default function PriorityBadge({ priority }) {
  const colors = PRIORITY_COLORS[priority];
  const label = PRIORITY_LABELS[priority];
  if (!colors) return null;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        fontFamily: "'Geist Sans', sans-serif",
        fontSize: 12,
        fontWeight: 500,
        color: colors.text,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: 5,
          height: 5,
          borderRadius: '50%',
          backgroundColor: colors.dot,
          flexShrink: 0,
        }}
      />
      {label}
    </span>
  );
}
