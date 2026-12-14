export function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={`flex flex-col overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface shadow-panel ${className}`}>
      {children}
    </section>
  );
}

export function PanelBar({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`flex flex-wrap items-center gap-2 border-line px-4 py-3 ${className}`}>{children}</div>;
}
