import api from './api';

export const getStats = () => api.get('/dashboard/stats').then((r) => r.data);

export const getTaskStatus = () => api.get('/dashboard/task-status').then((r) => r.data);

export const getTaskPriority = () => api.get('/dashboard/task-priority').then((r) => r.data);

export const getRecentTasks = (limit = 5) =>
  api.get('/dashboard/recent-tasks', { params: { limit } }).then((r) => r.data);

export const getCompletionTrend = (days = 14) =>
  api.get('/dashboard/completion-trend', { params: { days } }).then((r) => r.data);
