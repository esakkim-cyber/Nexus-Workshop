import axios from 'axios';

/**
 * Shared Axios instance.
 * - `withCredentials` allows the httpOnly auth cookie to be sent.
 * - In dev, Vite proxies `/api` to the Express server, keeping a single origin.
 * - No static Content-Type is set here: axios/the browser set it automatically
 *   (`application/json` for objects, `multipart/form-data` with boundary for
 *   FormData). A fixed header would break file uploads.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
});

// Force JSON for plain object bodies (so the server parses them correctly).
// FormData bodies are left untouched so the browser adds the multipart boundary.
api.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    delete config.headers?.['Content-Type'];
  } else if (config.data && typeof config.data === 'object' && !ArrayBuffer.isView(config.data)) {
    config.headers = { ...config.headers, 'Content-Type': 'application/json' };
  }
  return config;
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
