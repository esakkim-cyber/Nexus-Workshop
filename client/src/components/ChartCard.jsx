/** Card wrapper for dashboard charts with a title and optional hint. */
export default function ChartCard({ title, hint, children, className = '' }) {
  return (
    <div className={`card glass-sheen p-5 ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</h2>
        {hint && <span className="text-xs text-slate-400 dark:text-slate-500">{hint}</span>}
      </div>
      {children}
    </div>
  );
}
