import { useEffect, useState } from 'react';
import Modal from './Modal';
import Spinner from './Spinner';
import { TASK_PRIORITIES, TASK_STATUSES } from '../utils/constants';
import { toDateInputValue } from '../utils/format';

const EMPTY_FORM = {
  title: '',
  description: '',
  status: 'To Do',
  priority: 'Medium',
  assignedTo: '',
  startDate: '',
  dueDate: '',
};

/**
 * Create/edit task dialog.
 * Administrators (`canEditAll`) can change every field; members editing a task
 * they own may only change the status and description — mirroring the API rules.
 */
export default function TaskFormModal({
  open,
  mode = 'create',
  task = null,
  members = [],
  canEditAll = true,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        status: task.status || 'To Do',
        priority: task.priority || 'Medium',
        assignedTo: task.assignedTo?._id || '',
        startDate: toDateInputValue(task.startDate),
        dueDate: toDateInputValue(task.dueDate),
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [open, mode, task]);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const validate = () => {
    const next = {};
    if (canEditAll && !form.title.trim()) next.title = 'Title is required';
    if (form.startDate && form.dueDate && new Date(form.dueDate) < new Date(form.startDate)) {
      next.dueDate = 'Due date cannot be before the start date';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    // Only send the fields the current role is permitted to change.
    const payload = canEditAll
      ? {
          title: form.title.trim(),
          description: form.description.trim(),
          status: form.status,
          priority: form.priority,
          assignedTo: form.assignedTo || null,
          startDate: form.startDate || null,
          dueDate: form.dueDate || null,
        }
      : { status: form.status, description: form.description.trim() };

    setSaving(true);
    try {
      await onSubmit(payload);
    } finally {
      setSaving(false);
    }
  };

  const isEdit = mode === 'edit';

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      title={isEdit ? 'Edit task' : 'Create task'}
      description={
        canEditAll
          ? 'Provide the task details, assignment and schedule.'
          : 'You can update the status and description of this task.'
      }
      size="lg"
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" form="task-form" className="btn-primary" disabled={saving}>
            {saving && <Spinner />}
            {isEdit ? 'Save changes' : 'Create task'}
          </button>
        </>
      }
    >
      <form id="task-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label" htmlFor="task-title">
            Title
          </label>
          <input
            id="task-title"
            className="input"
            value={form.title}
            onChange={(e) => update('title', e.target.value)}
            placeholder="e.g. Finalize Q3 security audit report"
            disabled={!canEditAll || saving}
            maxLength={140}
          />
          {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title}</p>}
        </div>

        <div>
          <label className="label" htmlFor="task-description">
            Description
          </label>
          <textarea
            id="task-description"
            className="input min-h-[96px] resize-y"
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
            placeholder="Add context, acceptance criteria or links…"
            disabled={saving}
            maxLength={4000}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="task-status">
              Status
            </label>
            <select
              id="task-status"
              className="input"
              value={form.status}
              onChange={(e) => update('status', e.target.value)}
              disabled={saving}
            >
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" htmlFor="task-priority">
              Priority
            </label>
            <select
              id="task-priority"
              className="input"
              value={form.priority}
              onChange={(e) => update('priority', e.target.value)}
              disabled={!canEditAll || saving}
            >
              {TASK_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="task-assignee">
            Assign to
          </label>
          <select
            id="task-assignee"
            className="input"
            value={form.assignedTo}
            onChange={(e) => update('assignedTo', e.target.value)}
            disabled={!canEditAll || saving}
          >
            <option value="">Unassigned</option>
            {members.map((member) => (
              <option key={member._id} value={member._id}>
                {member.fullName} — {member.email}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="task-start">
              Start date
            </label>
            <input
              id="task-start"
              type="date"
              className="input"
              value={form.startDate}
              onChange={(e) => update('startDate', e.target.value)}
              disabled={!canEditAll || saving}
            />
          </div>
          <div>
            <label className="label" htmlFor="task-due">
              Due date
            </label>
            <input
              id="task-due"
              type="date"
              className="input"
              value={form.dueDate}
              onChange={(e) => update('dueDate', e.target.value)}
              disabled={!canEditAll || saving}
            />
            {errors.dueDate && <p className="mt-1 text-xs text-rose-600">{errors.dueDate}</p>}
          </div>
        </div>
      </form>
    </Modal>
  );
}
