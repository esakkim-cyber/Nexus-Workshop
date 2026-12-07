import api from './api';

export const listTasks = (params = {}) => api.get('/tasks', { params }).then((r) => r.data);

export const getTask = (id) => api.get(`/tasks/${id}`).then((r) => r.data);

export const createTask = (payload) => api.post('/tasks', payload).then((r) => r.data);

export const updateTask = (id, payload) => api.put(`/tasks/${id}`, payload).then((r) => r.data);

export const deleteTask = (id) => api.delete(`/tasks/${id}`).then((r) => r.data);

/** Uploads a file attachment to a task (multipart; axios sets the boundary). */
export const uploadAttachment = (taskId, file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post(`/tasks/${taskId}/attachments`, formData).then((r) => r.data);
};

export const deleteAttachment = (taskId, attachmentId) =>
  api.delete(`/tasks/${taskId}/attachments/${attachmentId}`).then((r) => r.data);
