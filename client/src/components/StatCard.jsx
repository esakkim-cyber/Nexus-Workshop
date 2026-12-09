import { TrendingDown, TrendingUp } from 'lucide-react';

/** Tone-tinted icon treatments — background wash, glyph colour and inset ring. */
const TONES = {
  brand:
    'bg-brand-500/10 text-brand-600 ring-brand-500/20 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-400/25',
  amber:
    'bg-amber-500/10 text-amber-600 ring-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25',
  emerald:
    'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/25',
  sky:
    'bg-sky-500/10 text-sky-600 ring-sky-500/20 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-400/25',
  rose:
    'bg-rose-500/10 text-rose-600 ring-rose-500/20 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/25',
  slate:
    'bg-slate-500/10 text-slate-600 ring-slate-500/20 dark:bg-slate-400/15 dark:text-slate-300 dark:ring-slate-400/25',
};

/**
 * Summary metric card used on the dashboard.
 * `trend` is optional: `{ direction: 'up' | 'down', value: '12%' }`.
 */
export default function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'brand',
  hint,
  trend,
  loading = false,
  className = '',
}) {
  const toneClass = TONES[tone] || TONES.brand;
  const trendUp = trend?.direction === 'up';

  return (
    <div className={`card glass-sheen group h-full p-5 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
        {Icon && (
          <span
            className={`flex h-10 w-10 flex-none items-center justify-center rounded-xl ring-1 ring-inset backdrop-blur-md transition-transform duration-200 group-hover:scale-105 ${toneClass}`}
          >
            <Icon className="h-5 w-5" />
          </span>
        )}
      </div>

      <div className="mt-3 flex items-end gap-2">
        {loading ? (
          <span className="skeleton inline-block h-9 w-16" />
        ) : (
          <span className="font-display text-3xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-white">
            {value}
          </span>
        )}
        {!loading && trend && (
          <span
            className={`mb-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
              trendUp
                ? 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20 dark:text-emerald-300'
                : 'bg-rose-500/10 text-rose-600 ring-rose-500/20 dark:text-rose-300'
            }`}
          >
            {trendUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {trend.value}
          </span>
        )}
      </div>

      {hint && <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">{hint}</p>}
    </div>
  );
}
