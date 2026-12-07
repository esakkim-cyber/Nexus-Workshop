export const ROLES = {
  ADMIN: 'Admin',
  MEMBER: 'Member',
};

export const TASK_STATUSES = ['To Do', 'In Progress', 'Completed'];
export const TASK_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

/** Tailwind badge classes per status. */
export const STATUS_BADGE = {
  'To Do':
    'bg-white/60 text-slate-600 ring-white/60 backdrop-blur-md dark:bg-white/[0.06] dark:text-slate-300 dark:ring-white/10',
  'In Progress':
    'bg-amber-500/15 text-amber-700 ring-amber-300/60 backdrop-blur-md dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
  Completed:
    'bg-emerald-500/15 text-emerald-700 ring-emerald-300/60 backdrop-blur-md dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
};

/** Tailwind badge classes per priority. */
export const PRIORITY_BADGE = {
  Low: 'bg-sky-500/15 text-sky-700 ring-sky-300/60 backdrop-blur-md dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30',
  Medium:
    'bg-indigo-500/15 text-indigo-700 ring-indigo-300/60 backdrop-blur-md dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30',
  High: 'bg-orange-500/15 text-orange-700 ring-orange-300/60 backdrop-blur-md dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-500/30',
  Critical:
    'bg-rose-500/15 text-rose-700 ring-rose-300/60 backdrop-blur-md dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
};

export const STATUS_CHART_COLORS = {
  'To Do': '#94a3b8',
  'In Progress': '#f59e0b',
  Completed: '#10b981',
};

export const PRIORITY_CHART_COLORS = {
  Low: '#0ea5e9',
  Medium: '#6366f1',
  High: '#f97316',
  Critical: '#f43f5e',
};

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'priority', label: 'Priority (high to low)' },
  { value: 'dueDate', label: 'Due date' },
  { value: 'title', label: 'Title (A to Z)' },
];
