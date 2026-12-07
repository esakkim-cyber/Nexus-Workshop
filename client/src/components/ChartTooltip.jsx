/** Shared Recharts tooltip styled to match the app. */
export default function ChartTooltip({ active, payload, label, valueSuffix = '' }) {
  if (!active || !payload || payload.length === 0) return null;

  const heading = label !== undefined ? label : payload[0]?.name;

  return (
    <div className="rounded-xl border border-white/60 bg-white/80 px-3 py-2 text-xs shadow-pop backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80">
      {heading !== undefined && (
        <p className="mb-1 font-semibold text-slate-700 dark:text-slate-200">{heading}</p>
      )}
      {payload.map((entry) => (
        <p key={entry.dataKey || entry.name} className="text-slate-500 dark:text-slate-400">
          {entry.name}:{' '}
          <span className="font-semibold text-slate-800 dark:text-slate-100">
            {entry.value}
            {valueSuffix}
          </span>
        </p>
      ))}
    </div>
  );
}
