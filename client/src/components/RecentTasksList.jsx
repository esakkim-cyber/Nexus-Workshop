import { Link } from 'react-router-dom';
import { ArrowRight, Inbox } from 'lucide-react';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';
import Avatar from './Avatar';
import { formatDate } from '../utils/format';

/** Compact list of recently updated tasks for the dashboard. */
export default function RecentTasksList({ tasks = [], loading = false }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex animate-pulse items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-2/3 rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-3 w-1/3 rounded bg-slate-200 dark:bg-slate-700" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-10 text-center">
        <span className="tile h-11 w-11 text-slate-400 dark:text-slate-400">
          <Inbox className="h-5 w-5" />
        </span>
        <p className="text-sm text-slate-500 dark:text-slate-400">No recent activity yet.</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-white/40 dark:divide-white/10">
      {tasks.map((task) => (
        <div key={task._id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
          <Avatar name={task.assignedTo?.fullName || 'Unassigned'} size="sm" src={task.assignedTo?.avatarUrl} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
              {task.title}
            </p>
            <p className="mt-0.5 truncate text-xs text-slate-400 dark:text-slate-500">
              {task.assignedTo?.fullName || 'Unassigned'} · Due {formatDate(task.dueDate)}
            </p>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
          </div>
        </div>
      ))}
      <div className="pt-3">
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 transition hover:text-brand-700 dark:text-brand-400"
        >
          View all tasks
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
