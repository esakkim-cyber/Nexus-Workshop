import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ListChecks,
  Plus,
  Timer,
  Users,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import ErrorState from '../components/ErrorState';
import ChartCard from '../components/ChartCard';
import TaskStatusChart from '../components/TaskStatusChart';
import TaskPriorityChart from '../components/TaskPriorityChart';
import CompletionTrendChart from '../components/CompletionTrendChart';
import RecentTasksList from '../components/RecentTasksList';
import Reveal from '../components/Reveal';
import TiltCard from '../components/TiltCard';
import { useAuth } from '../hooks/useAuth';
import * as dashboardService from '../services/dashboardService';

const INITIAL_STATE = {
  loading: true,
  error: null,
  stats: null,
  status: [],
  priority: [],
  trend: [],
  recent: [],
};

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [state, setState] = useState(INITIAL_STATE);

  const load = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const [stats, status, priority, trend, recent] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getTaskStatus(),
        dashboardService.getTaskPriority(),
        dashboardService.getCompletionTrend(14),
        dashboardService.getRecentTasks(6),
      ]);

      setState({
        loading: false,
        error: null,
        stats: stats.data,
        status: status.data.distribution,
        priority: priority.data.distribution,
        trend: trend.data.trend,
        recent: recent.data.tasks,
      });
    } catch (error) {
      setState((prev) => ({ ...prev, loading: false, error: error.message }));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const stats = state.stats || {};
  const firstName = user?.fullName?.split(' ')[0] || 'there';

  const statCards = [
    {
      label: 'Total tasks',
      value: stats.totalTasks ?? 0,
      icon: ListChecks,
      tone: 'brand',
      hint: 'Across the workspace',
    },
    {
      label: 'Completed',
      value: stats.completedTasks ?? 0,
      icon: CheckCircle2,
      tone: 'emerald',
      hint: `${stats.completionRate ?? 0}% completion rate`,
    },
    { label: 'In progress', value: stats.inProgressTasks ?? 0, icon: Timer, tone: 'amber' },
    { label: 'Pending (to do)', value: stats.pendingTasks ?? 0, icon: Clock, tone: 'sky' },
    {
      label: 'Overdue',
      value: stats.overdueTasks ?? 0,
      icon: AlertTriangle,
      tone: 'rose',
      hint: 'Past due and not completed',
    },
    ...(isAdmin
      ? [
          {
            label: 'Team members',
            value: stats.totalTeamMembers ?? 0,
            icon: Users,
            tone: 'slate',
            hint: `${stats.totalMembers ?? 0} with the member role`,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title={`Welcome back, ${firstName}`}
        subtitle="Here is what is happening across your workspace today."
        actions={
          <button
            type="button"
            onClick={() => navigate('/tasks')}
            className="btn-secondary"
          >
            <ListChecks className="h-4 w-4" />
            View all tasks
          </button>
        }
      />

      {state.error ? (
        <div className="card">
          <ErrorState message={state.error} onRetry={load} />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {statCards.map((card, index) => (
              <Reveal key={card.label} className="h-full" delay={index * 60}>
                <TiltCard max={6} radius="rounded-3xl" className="h-full">
                  <StatCard {...card} loading={state.loading} className="h-full" />
                </TiltCard>
              </Reveal>
            ))}
          </div>

          {isAdmin && (
            <Reveal delay={60}>
              <div className="card flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    Quick actions
                  </p>
                  <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                    Create a task, manage assignments or review the team.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('/tasks', { state: { openCreate: true } })}
                    className="btn-primary"
                  >
                    <Plus className="h-4 w-4" />
                    New task
                  </button>
                  <button type="button" onClick={() => navigate('/team')} className="btn-secondary">
                    <Users className="h-4 w-4" />
                    Manage team
                  </button>
                </div>
              </div>
            </Reveal>
          )}

          <div className="grid gap-5 lg:grid-cols-2">
            <Reveal>
              <TaskStatusChart distribution={state.status} loading={state.loading} />
            </Reveal>
            <Reveal delay={80}>
              <TaskPriorityChart distribution={state.priority} loading={state.loading} />
            </Reveal>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <Reveal className="lg:col-span-2">
              <CompletionTrendChart trend={state.trend} loading={state.loading} />
            </Reveal>
            <Reveal delay={80}>
              <ChartCard title="Recent tasks" hint="Latest updates">
                <RecentTasksList tasks={state.recent} loading={state.loading} />
              </ChartCard>
            </Reveal>
          </div>
        </>
      )}
    </div>
  );
}
