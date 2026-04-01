import { getStatusLabels, getStatusColors } from '../../lib/constants';

export default function StatusBadge({ status }) {
  const colors = getStatusColors()[status];
  const label = getStatusLabels()[status];
  if (!colors) return null;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '3px 10px',
        borderRadius: 6,
        backgroundColor: colors.bg,
        fontFamily: "'Geist Sans', sans-serif",
        fontSize: 11,
        fontWeight: 600,
        color: colors.color,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          backgroundColor: colors.color,
          flexShrink: 0,
        }}
      />
      {label}
    </span>
  );
}
