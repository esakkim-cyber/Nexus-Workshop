import axios from 'axios';

/**
 * Shared Axios instance.
 * - `withCredentials` allows the httpOnly auth cookie to be sent.
 * - In dev, Vite proxies `/api` to the Express server, keeping a single origin.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Normalize errors so callers always receive a readable `message` and `status`.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;
    const message =
      data?.errors?.[0]?.message ||
      data?.message ||
      error.message ||
      'Something went wrong. Please try again.';

    return Promise.reject(Object.assign(new Error(message), { status, data }));
  }
);

export default api;
