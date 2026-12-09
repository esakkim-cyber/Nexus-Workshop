import { ClipboardList, Pencil, Trash2 } from 'lucide-react';
import PriorityBadge from './PriorityBadge';
import Avatar from './Avatar';
import EmptyState from './EmptyState';
import { TASK_STATUSES } from '../utils/constants';
import { describeDueDate, formatDate } from '../utils/format';

const DUE_TONES = {
  danger: 'text-rose-600 dark:text-rose-400',
  warn: 'text-amber-600 dark:text-amber-400',
  default: 'text-slate-600 dark:text-slate-300',
  muted: 'text-slate-400 dark:text-slate-500',
};

const STATUS_SELECT =
  'rounded-lg border border-white/60 bg-white/70 px-2 py-1.5 text-xs font-medium text-slate-700 outline-none backdrop-blur-md transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-white/10 dark:bg-white/[0.08] dark:text-slate-200';

/** Inline status control — the primary write action available to every member. */
function StatusSelect({ task, onChange, className = '' }) {
  return (
    <select
      value={task.status}
      onChange={(event) => onChange?.(task, event.target.value)}
      className={`${STATUS_SELECT} ${className}`}
      aria-label={`Update status for ${task.title}`}
    >
      {TASK_STATUSES.map((status) => (
        <option key={status} value={status}>
          {status}
        </option>
      ))}
    </select>
  );
}

function RowActions({ task, canManage, canEdit, onEdit, onDelete }) {
  return (
    <div className="flex items-center gap-1">
      {canEdit && (
        <button
          type="button"
          onClick={() => onEdit?.(task)}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-white/70 hover:text-brand-600 focus-visible:bg-white/70 dark:hover:bg-white/[0.1] dark:hover:text-brand-400"
          title={canManage ? 'Edit task' : 'Update task'}
          aria-label={`Edit ${task.title}`}
        >
          <Pencil className="h-4 w-4" />
        </button>
      )}
      {canManage && (
        <button
          type="button"
          onClick={() => onDelete?.(task)}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-100/70 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
          title="Delete task"
          aria-label={`Delete ${task.title}`}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

function SkeletonRows() {
  return Array.from({ length: 5 }).map((_, index) => (
    <tr key={index} className="animate-pulse">
      <td className="px-4 py-4">
        <div className="skeleton h-3.5 w-52" />
      </td>
      <td className="px-4 py-4">
        <div className="skeleton h-3.5 w-28" />
      </td>
      <td className="px-4 py-4">
        <div className="skeleton h-5 w-16 rounded-full" />
      </td>
      <td className="px-4 py-4">
        <div className="skeleton h-5 w-20 rounded-full" />
      </td>
      <td className="px-4 py-4">
        <div className="skeleton h-3.5 w-24" />
      </td>
      <td className="px-4 py-4" />
    </tr>
  ));
}

function SkeletonCards() {
  return Array.from({ length: 4 }).map((_, index) => (
    <li key={index} className="animate-pulse rounded-2xl border border-white/50 p-4 dark:border-white/10">
      <div className="flex items-start justify-between gap-3">
        <div className="skeleton h-4 w-40" />
        <div className="skeleton h-5 w-16 rounded-full" />
      </div>
      <div className="skeleton mt-3 h-3.5 w-28" />
      <div className="mt-3 flex items-center justify-between">
        <div className="skeleton h-7 w-24 rounded-lg" />
        <div className="skeleton h-3.5 w-20" />
      </div>
    </li>
  ));
}

/**
 * Task list with a desktop table and a mobile card layout for the same data.
 * Administrators can edit and delete; any authenticated workspace member can
 * change a task's status inline. Actions are gated here and re-checked by the API.
 */
export default function TaskTable({
  tasks = [],
  loading = false,
  canManage = false,
  currentUserId,
  onEdit,
  onDelete,
  onStatusChange,
  emptyAction,
}) {
  if (!loading && tasks.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No tasks found"
        description="Try adjusting your filters, or create a new task to get started."
        action={emptyAction}
      />
    );
  }

  /** Derive per-task permissions and due-date metadata once for both views. */
  const metaFor = (task) => {
    const isAssignee = Boolean(
      currentUserId && task.assignedTo && task.assignedTo._id === currentUserId
    );
    return {
      due: describeDueDate(task.dueDate, task.status),
      canEdit: canManage || isAssignee || task.createdBy?._id === currentUserId,
    };
  };

  return (
    <>
      {/* Desktop / tablet: data table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/50 text-xs uppercase tracking-wide text-slate-500 dark:border-white/10 dark:text-slate-400">
              <th className="px-4 py-3 font-semibold">Task</th>
              <th className="px-4 py-3 font-semibold">Assignee</th>
              <th className="px-4 py-3 font-semibold">Priority</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Due date</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/40 dark:divide-white/10">
            {loading ? (
              <SkeletonRows />
            ) : (
              tasks.map((task) => {
                const { due, canEdit } = metaFor(task);
                return (
                  <tr
                    key={task._id}
                    className="group transition-colors hover:bg-white/40 dark:hover:bg-white/[0.06]"
                  >
                    <td className="max-w-xs px-4 py-3.5">
                      <p className="truncate font-medium text-slate-800 dark:text-slate-100">
                        {task.title}
                      </p>
                      {task.description && (
                        <p className="mt-0.5 truncate text-xs text-slate-400 dark:text-slate-500">
                          {task.description}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      {task.assignedTo ? (
                        <div className="flex items-center gap-2">
                          <Avatar name={task.assignedTo.fullName} size="sm" src={task.assignedTo.avatarUrl} />
                          <div className="min-w-0">
                            <p className="truncate text-sm text-slate-700 dark:text-slate-200">
                              {task.assignedTo.fullName}
                            </p>
                            <p className="truncate text-xs text-slate-400 dark:text-slate-500">
                              {task.assignedTo.role}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs italic text-slate-400 dark:text-slate-500">
                          Unassigned
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <PriorityBadge priority={task.priority} />
                    </td>

                    <td className="px-4 py-3.5">
                      <StatusSelect task={task} onChange={onStatusChange} />
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      <p className={`text-sm font-medium ${DUE_TONES[due.tone]}`}>{due.label}</p>
                      {task.dueDate && due.tone !== 'muted' && (
                        <p className="text-xs text-slate-400 dark:text-slate-500">
                          {formatDate(task.dueDate)}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end">
                        <RowActions
                          task={task}
                          canManage={canManage}
                          canEdit={canEdit}
                          onEdit={onEdit}
                          onDelete={onDelete}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked cards (no horizontal scroll) */}
      <ul className="space-y-3 p-3 md:hidden">
        {loading ? (
          <SkeletonCards />
        ) : (
          tasks.map((task) => {
            const { due, canEdit } = metaFor(task);
            return (
              <li
                key={task._id}
                className="rounded-2xl border border-white/50 bg-white/50 p-4 backdrop-blur-md transition-colors dark:border-white/10 dark:bg-white/[0.04]"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 flex-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {task.title}
                  </p>
                  <PriorityBadge priority={task.priority} />
                </div>

                {task.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400 dark:text-slate-500">
                    {task.description}
                  </p>
                )}

                <div className="mt-3 flex items-center gap-2">
                  {task.assignedTo ? (
                    <>
                      <Avatar
                        name={task.assignedTo.fullName}
                        size="sm"
                        src={task.assignedTo.avatarUrl}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-slate-700 dark:text-slate-200">
                          {task.assignedTo.fullName}
                        </p>
                        <p className="truncate text-[11px] text-slate-400 dark:text-slate-500">
                          {task.assignedTo.role}
                        </p>
                      </div>
                    </>
                  ) : (
                    <span className="text-xs italic text-slate-400 dark:text-slate-500">
                      Unassigned
                    </span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/50 pt-3 dark:border-white/10">
                  <StatusSelect task={task} onChange={onStatusChange} />
                  <span className={`text-xs font-medium ${DUE_TONES[due.tone]}`}>
                    {task.dueDate && due.tone !== 'muted'
                      ? formatDate(task.dueDate)
                      : due.label}
                  </span>
                  <div className="ml-auto">
                    <RowActions
                      task={task}
                      canManage={canManage}
                      canEdit={canEdit}
                      onEdit={onEdit}
                      onDelete={onDelete}
                    />
                  </div>
                </div>
              </li>
            );
          })
        )}
      </ul>
    </>
  );
}
