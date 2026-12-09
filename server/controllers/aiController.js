const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Task = require('../models/Task');
const User = require('../models/User');
const { ROLES } = require('../models/User');
const geminiService = require('../services/geminiService');
const { scopeFilter } = require('../utils/queryUtils');

const WORKSPACE = () => process.env.WORKSPACE_ID || 'default';

/** Builds a compact snapshot of the caller's tasks for AI grounding. */
const buildContext = async (user) => {
  const scope = scopeFilter(user);
  const [total, completed, inProgress, pending, overdue, teamMembers] = await Promise.all([
    Task.countDocuments(scope),
    Task.countDocuments({ ...scope, status: 'Completed' }),
    Task.countDocuments({ ...scope, status: 'In Progress' }),
    Task.countDocuments({ ...scope, status: 'To Do' }),
    Task.countDocuments({ ...scope, status: { $ne: 'Completed' }, dueDate: { $lt: new Date(), $ne: null } }),
    user.role === ROLES.ADMIN ? User.countDocuments({ isActive: true }) : Promise.resolve(null),
  ]);

  return {
    scope: user.role === ROLES.ADMIN ? 'Workspace-wide' : 'Your tasks',
    totalTasks: total,
    completed,
    inProgress,
    pending,
    overdue,
    completionRate: total ? Math.round((completed / total) * 100) : 0,
    ...(teamMembers !== null ? { activeTeamMembers: teamMembers } : {}),
  };
};

/**
 * @route  POST /api/ai/assistant
 * @desc   Conversational workspace assistant. The reply is grounded in a
 *         role-scoped snapshot of the caller's tasks.
 */
const assistant = asyncHandler(async (req, res) => {
  const message = String(req.body.message || '').trim();
  if (!message) throw new ApiError(400, 'A message is required');
  if (message.length > 2000) throw new ApiError(400, 'Message is too long (max 2000 characters)');

  const history = Array.isArray(req.body.history) ? req.body.history.slice(-10) : [];
  const context = await buildContext(req.user);

  const { reply } = await geminiService.chat({ message, history, context });

  res.json({ success: true, data: { reply, context } });
});

/**
 * @route  POST /api/ai/task-suggestions
 * @desc   Suggests subtasks, effort estimate and risks for a planned task.
 */
const taskSuggestions = asyncHandler(async (req, res) => {
  const title = String(req.body.title || '').trim();
  if (!title) throw new ApiError(400, 'A task title is required');
  if (title.length > 140) throw new ApiError(400, 'Task title is too long');

  const description = String(req.body.description || '').slice(0, 4000);
  const priority = req.body.priority ? String(req.body.priority) : undefined;

  const suggestions = await geminiService.suggestSubtasks({ title, description, priority });

  res.json({ success: true, data: { suggestions } });
});

module.exports = { assistant, taskSuggestions };
