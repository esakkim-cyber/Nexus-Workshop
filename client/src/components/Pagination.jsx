import { ChevronLeft, ChevronRight } from 'lucide-react';

/** Pagination control for list views. */
export default function Pagination({ page, pages, total, limit, onChange }) {
  if (!total) return null;

  const start = (page - 1) * limit + 1;
  const end = Math.min(total, page * limit);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-white/50 px-4 py-3 sm:flex-row dark:border-white/10">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Showing <span className="font-medium text-slate-700 dark:text-slate-200">{start}</span>–
        <span className="font-medium text-slate-700 dark:text-slate-200">{end}</span> of{' '}
        <span className="font-medium text-slate-700 dark:text-slate-200">{total}</span>
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="btn-secondary !px-3 !py-1.5"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </button>
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Page {page} of {pages}
        </span>
        <button
          type="button"
          className="btn-secondary !px-3 !py-1.5"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
