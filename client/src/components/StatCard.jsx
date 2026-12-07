const TONES = {
  brand: 'text-brand-600 dark:text-brand-300',
  amber: 'text-amber-600 dark:text-amber-300',
  emerald: 'text-emerald-600 dark:text-emerald-300',
  sky: 'text-sky-600 dark:text-sky-300',
  rose: 'text-rose-600 dark:text-rose-300',
  slate: 'text-slate-600 dark:text-slate-300',
};

/** Summary metric card used on the dashboard. */
export default function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'brand',
  hint,
  loading = false,
  className = '',
}) {
  return (
    <div className={`card glass-sheen h-full p-5 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
        {Icon && (
          <span
            className={`tile h-9 w-9 flex-none rounded-xl ${
              TONES[tone] || TONES.brand
            }`}
          >
            <Icon className="h-5 w-5" />
          </span>
        )}
      </div>
      <div className="mt-3">
        {loading ? (
          <span className="inline-block h-8 w-14 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700" />
        ) : (
          <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {value}
          </span>
        )}
      </div>
      {hint && <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{hint}</p>}
    </div>
  );
}
