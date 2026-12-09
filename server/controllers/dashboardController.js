const asyncHandler = require('../utils/asyncHandler');
const Task = require('../models/Task');
const { TASK_STATUS, TASK_PRIORITY } = require('../models/Task');
const User = require('../models/User');
const { ROLES } = require('../models/User');
const { serializeTask } = require('../utils/taskSerializer');
const { scopeFilter } = require('../utils/queryUtils');

const WORKSPACE = () => process.env.WORKSPACE_ID || 'default';
const USER_PROJECTION = 'fullName email role avatarUrl';

/**
 * Base scope for dashboard queries. Administrators see the whole workspace;
 * members see only their own assigned/created tasks so the cards stay accurate.
 */
const baseScope = (user) => scopeFilter(user);

/**
 * @route  GET /api/dashboard/stats
 * @desc   Summary counters for the dashboard cards.
 */
const getStats = asyncHandler(async (req, res) => {
  const scope = baseScope(req.user);
  const now = new Date();

  const [totalTasks, completedTasks, inProgressTasks, pendingTasks, overdueTasks] =
    await Promise.all([
      Task.countDocuments(scope),
      Task.countDocuments({ ...scope, status: 'Completed' }),
      Task.countDocuments({ ...scope, status: 'In Progress' }),
      Task.countDocuments({ ...scope, status: 'To Do' }),
      Task.countDocuments({ ...scope, status: { $ne: 'Completed' }, dueDate: { $lt: now } }),
    ]);

  const data = {
    totalTasks,
    completedTasks,
    inProgressTasks,
    pendingTasks,
    overdueTasks,
    completionRate: totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0,
  };

  // Team size is only meaningful (and permitted) for administrators.
  if (req.user.role === ROLES.ADMIN) {
    data.totalTeamMembers = await User.countDocuments({ isActive: true });
    data.totalMembers = await User.countDocuments({ role: ROLES.MEMBER, isActive: true });
  }

  res.json({ success: true, data });
});

/**
 * @route  GET /api/dashboard/task-status
 * @desc   Task counts grouped by status (doughnut chart).
 */
const getTaskStatus = asyncHandler(async (req, res) => {
  const rows = await Task.aggregate([
    { $match: baseScope(req.user) },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const counts = Object.fromEntries(rows.map((r) => [r._id, r.count]));
  const data = TASK_STATUS.map((status) => ({ status, count: counts[status] || 0 }));

  res.json({ success: true, data: { distribution: data } });
});

/**
 * @route  GET /api/dashboard/task-priority
 * @desc   Task counts grouped by priority (bar chart).
 */
const getTaskPriority = asyncHandler(async (req, res) => {
  const rows = await Task.aggregate([
    { $match: baseScope(req.user) },
    { $group: { _id: '$priority', count: { $sum: 1 } } },
  ]);

  const counts = Object.fromEntries(rows.map((r) => [r._id, r.count]));
  const data = TASK_PRIORITY.map((priority) => ({ priority, count: counts[priority] || 0 }));

  res.json({ success: true, data: { distribution: data } });
});

/**
 * @route  GET /api/dashboard/recent-tasks
 * @desc   Most recently updated tasks.
 */
const getRecentTasks = asyncHandler(async (req, res) => {
  const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 5));

  const tasks = await Task.find(baseScope(req.user))
    .sort({ updatedAt: -1 })
    .limit(limit)
    .populate('assignedTo', USER_PROJECTION)
    .populate('createdBy', USER_PROJECTION);

  res.json({ success: true, data: { tasks: tasks.map(serializeTask) } });
});

/**
 * @route  GET /api/dashboard/completion-trend
 * @desc   Number of tasks completed per day over a trailing window.
 */
const getCompletionTrend = asyncHandler(async (req, res) => {
  const days = Math.min(60, Math.max(7, parseInt(req.query.days, 10) || 14));

  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - (days - 1));

  const rows = await Task.aggregate([
    {
      $match: {
        ...baseScope(req.user),
        status: 'Completed',
        completedAt: { $gte: since, $ne: null },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const counts = Object.fromEntries(rows.map((r) => [r._id, r.count]));
  const trend = [];
  for (let i = 0; i < days; i += 1) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    trend.push({ date: key, completed: counts[key] || 0 });
  }

  res.json({ success: true, data: { trend } });
});

module.exports = { getStats, getTaskStatus, getTaskPriority, getRecentTasks, getCompletionTrend };
