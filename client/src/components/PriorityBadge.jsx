import { PRIORITY_BADGE } from '../utils/constants';

const DOT = {
  Low: 'bg-sky-500',
  Medium: 'bg-indigo-500',
  High: 'bg-orange-500',
  Critical: 'bg-rose-500',
};

/** Colored pill for a task priority. */
export default function PriorityBadge({ priority }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
        PRIORITY_BADGE[priority] || 'bg-slate-100 text-slate-700 ring-slate-200'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOT[priority] || 'bg-slate-400'}`} />
      {priority}
    </span>
  );
}
