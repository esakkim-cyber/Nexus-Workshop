import Reveal from './Reveal';

/**
 * Consistent page title block with optional actions.
 * `eyebrow` renders a small accent label above the title for extra hierarchy.
 */
export default function PageHeader({ title, subtitle, eyebrow, actions }) {
  return (
    <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="eyebrow mb-1.5 flex items-center gap-2">
            <span
              className="h-3 w-1 rounded-full bg-gradient-to-b from-brand-500 to-violet-500"
              aria-hidden="true"
            />
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-[1.75rem]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </Reveal>
  );
}
