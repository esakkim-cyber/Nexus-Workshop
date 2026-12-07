import api from './api';

/** Sends a message to the workspace AI assistant. */
export const askAssistant = (message, history = []) =>
  api.post('/ai/assistant', { message, history }).then((r) => r.data);

/** Requests structured subtask suggestions for a planned task. */
export const suggestSubtasks = (payload) =>
  api.post('/ai/task-suggestions', payload).then((r) => r.data);
