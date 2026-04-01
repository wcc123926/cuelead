export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex items-center justify-between pb-4 mb-4 border-b border-border-subtle">
      <div>
        <h1 className="text-[20px] font-semibold text-text-primary" style={{ fontFamily: "'Geist Sans', sans-serif" }}>
          {title}
        </h1>
        {subtitle && (
          <p className="text-[13px] text-text-secondary mt-0.5">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
