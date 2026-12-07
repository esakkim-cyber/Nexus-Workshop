import api from './api';

export const listUsers = (params = {}) => api.get('/users', { params }).then((r) => r.data);

export const getUser = (id) => api.get(`/users/${id}`).then((r) => r.data);

export const updateUser = (id, payload) => api.put(`/users/${id}`, payload).then((r) => r.data);

export const updateUserRole = (id, role) =>
  api.patch(`/users/${id}/role`, { role }).then((r) => r.data);

/**
 * Uploads an avatar image. Axios detects the FormData body in the browser and
 * sets the multipart boundary automatically.
 */
export const uploadAvatar = (id, file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post(`/users/${id}/avatar`, formData).then((r) => r.data);
};

export const deleteAvatar = (id) => api.delete(`/users/${id}/avatar`).then((r) => r.data);
