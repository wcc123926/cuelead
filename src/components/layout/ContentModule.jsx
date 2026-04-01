export default function ContentModule({ children }) {
  return (
    <div
      className="flex flex-col overflow-hidden bg-bg-surface border border-border-subtle rounded-xl"
      style={{ flex: 1, minHeight: 0, position: 'relative' }}
    >
      {children}
    </div>
  );
}
