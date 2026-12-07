import { Search, SlidersHorizontal, X } from 'lucide-react';
import { SORT_OPTIONS, TASK_PRIORITIES, TASK_STATUSES } from '../utils/constants';

const EMPTY = {
  search: '',
  status: '',
  priority: '',
  assignedTo: '',
  sort: 'newest',
  overdue: false,
};

/** Search, filter and sort controls for the task list. */
export default function TaskFilters({ filters, onChange, members = [], showAssignee = false }) {
  const set = (key, value) => onChange({ ...filters, [key]: value });

  const hasActiveFilters =
    filters.search ||
    filters.status ||
    filters.priority ||
    filters.assignedTo ||
    filters.overdue ||
    filters.sort !== 'newest';

  return (
    <div className="border-b border-white/50 p-4 dark:border-white/10">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={filters.search}
            onChange={(event) => set('search', event.target.value)}
            placeholder="Search tasks by title…"
            className="input pl-9"
            aria-label="Search tasks"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:w-auto">
          <select
            className="input"
            value={filters.status}
            onChange={(event) => set('status', event.target.value)}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            className="input"
            value={filters.priority}
            onChange={(event) => set('priority', event.target.value)}
            aria-label="Filter by priority"
          >
            <option value="">All priorities</option>
            {TASK_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>

          {showAssignee && (
            <select
              className="input"
              value={filters.assignedTo}
              onChange={(event) => set('assignedTo', event.target.value)}
              aria-label="Filter by assignee"
            >
              <option value="">All assignees</option>
              {members.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.fullName}
                </option>
              ))}
            </select>
          )}

          <select
            className="input"
            value={filters.sort}
            onChange={(event) => set('sort', event.target.value)}
            aria-label="Sort tasks"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => set('overdue', !filters.overdue)}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-inset backdrop-blur-md transition ${
            filters.overdue
              ? 'bg-rose-500/15 text-rose-700 ring-rose-300/60 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30'
              : 'bg-white/60 text-slate-600 ring-white/60 hover:bg-white/85 dark:bg-white/[0.06] dark:text-slate-300 dark:ring-white/10 dark:hover:bg-white/[0.12]'
          }`}
        >
          Overdue only
        </button>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => onChange({ ...EMPTY })}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <X className="h-3.5 w-3.5" />
            Clear filters
          </button>
        )}

        <span className="ml-auto hidden items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 sm:inline-flex">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filters apply instantly
        </span>
      </div>
    </div>
  );
}
