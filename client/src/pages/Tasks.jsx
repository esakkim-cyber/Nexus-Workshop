import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Plus, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/PageHeader';
import TaskFilters from '../components/TaskFilters';
import TaskTable from '../components/TaskTable';
import Pagination from '../components/Pagination';
import TaskFormModal from '../components/TaskFormModal';
import ConfirmDialog from '../components/ConfirmDialog';
import ErrorState from '../components/ErrorState';
import Reveal from '../components/Reveal';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import * as taskService from '../services/taskService';
import * as userService from '../services/userService';

const PAGE_SIZE = 8;

const DEFAULT_FILTERS = {
  search: '',
  status: '',
  priority: '',
  assignedTo: '',
  sort: 'newest',
  overdue: false,
};

export default function Tasks() {
  const { user, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const debouncedSearch = useDebounce(filters.search, 400);
  const [page, setPage] = useState(1);

  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: PAGE_SIZE, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [members, setMembers] = useState([]);

  const [formState, setFormState] = useState({ open: false, mode: 'create', task: null });
  const [deleteState, setDeleteState] = useState({ open: false, task: null, loading: false });

  const queryParams = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      sort: filters.sort,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.priority ? { priority: filters.priority } : {}),
      ...(filters.assignedTo ? { assignedTo: filters.assignedTo } : {}),
      ...(filters.overdue ? { overdue: 'true' } : {}),
    }),
    [
      page,
      filters.sort,
      filters.status,
      filters.priority,
      filters.assignedTo,
      filters.overdue,
      debouncedSearch,
    ]
  );

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await taskService.listTasks(queryParams);
      setTasks(res.data.tasks);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [queryParams]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // Administrators need the member list for assignment and filtering.
  useEffect(() => {
    if (!isAdmin) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const res = await userService.listUsers();
        if (!cancelled) setMembers(res.data.users.filter((u) => u.isActive));
      } catch {
        if (!cancelled) setMembers([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  // Deep-link support: "New task" quick action from the dashboard.
  useEffect(() => {
    if (location.state?.openCreate && isAdmin) {
      setFormState({ open: true, mode: 'create', task: null });
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, location.pathname, isAdmin, navigate]);

  const updateFilters = (next) => {
    setFilters(next);
    setPage(1);
  };

  const handleSubmit = async (payload) => {
    try {
      if (formState.mode === 'edit' && formState.task) {
        await taskService.updateTask(formState.task._id, payload);
        toast.success('Task updated successfully');
      } else {
        await taskService.createTask(payload);
        toast.success('Task created successfully');
      }
      setFormState({ open: false, mode: 'create', task: null });
      await loadTasks();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleStatusChange = async (task, status) => {
    try {
      await taskService.updateTask(task._id, { status });
      toast.success(`Status updated to "${status}"`);
      await loadTasks();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const confirmDelete = async () => {
    if (!deleteState.task) return;
    setDeleteState((prev) => ({ ...prev, loading: true }));
    try {
      await taskService.deleteTask(deleteState.task._id);
      toast.success('Task deleted');
      setDeleteState({ open: false, task: null, loading: false });
      await loadTasks();
    } catch (err) {
      toast.error(err.message);
      setDeleteState((prev) => ({ ...prev, loading: false }));
    }
  };

  const canManage = isAdmin;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workflow"
        title="Tasks"
        subtitle={
          isAdmin
            ? 'Create, assign and track every task across the workspace.'
            : 'View every task across the workspace and update the ones assigned to you.'
        }
        actions={
          <>
            <button type="button" onClick={loadTasks} className="btn-secondary" disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            {canManage && (
              <button
                type="button"
                onClick={() => setFormState({ open: true, mode: 'create', task: null })}
                className="btn-primary"
              >
                <Plus className="h-4 w-4" />
                New task
              </button>
            )}
          </>
        }
      />

      <Reveal className="card overflow-hidden">
        <TaskFilters
          filters={{ ...filters, search: filters.search }}
          onChange={updateFilters}
          members={members}
          showAssignee
        />

        {error ? (
          <ErrorState message={error} onRetry={loadTasks} />
        ) : (
          <TaskTable
            tasks={tasks}
            loading={loading}
            canManage={canManage}
            currentUserId={user?._id}
            onEdit={(task) => setFormState({ open: true, mode: 'edit', task })}
            onDelete={(task) => setDeleteState({ open: true, task, loading: false })}
            onStatusChange={handleStatusChange}
            emptyAction={
              canManage ? (
                <button
                  type="button"
                  onClick={() => setFormState({ open: true, mode: 'create', task: null })}
                  className="btn-primary"
                >
                  <Plus className="h-4 w-4" />
                  Create your first task
                </button>
              ) : null
            }
          />
        )}

        {!error && (
          <Pagination
            page={pagination.page}
            pages={pagination.pages}
            total={pagination.total}
            limit={pagination.limit}
            onChange={setPage}
          />
        )}
      </Reveal>

      <TaskFormModal
        open={formState.open}
        mode={formState.mode}
        task={formState.task}
        members={members}
        canEditAll={canManage || formState.mode === 'create'}
        onClose={() => setFormState({ open: false, mode: 'create', task: null })}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={deleteState.open}
        title="Delete this task?"
        message={`"${deleteState.task?.title}" will be permanently removed. This action cannot be undone.`}
        confirmLabel="Delete task"
        loading={deleteState.loading}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteState({ open: false, task: null, loading: false })}
      />
    </div>
  );
}
