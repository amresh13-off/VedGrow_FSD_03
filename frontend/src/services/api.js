import axios from 'axios';

/**
 * Shared Axios instance.
 * - baseURL comes from VITE_API_BASE_URL with a sensible fallback.
 * - The Vite dev server proxies /api to http://localhost:5000 (see vite.config.js)
 *   so in development we can leave baseURL empty and just use relative paths.
 * - 10-second timeout so a hung server doesn't lock the UI.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Convert an Axios error into a plain serialisable error.
 * - Pulls the server's `{ message, errors }` payload when present.
 * - Falls back to a friendly default for network errors.
 */
export const normaliseError = (err) => {
  if (err?.response?.data) {
    return {
      message: err.response.data.message || 'Request failed',
      errors: err.response.data.errors || [],
      status: err.response.status,
    };
  }
  if (err?.request) {
    return { message: 'Network error — please check your connection', errors: [], status: 0 };
  }
  return { message: err?.message || 'Unexpected error', errors: [], status: 0 };
};

/* ---------------------------------------------------------------------------
 * Global error broadcaster
 * -------------------------------------------------------------------------- */

/**
 * Handlers registered via registerGlobalErrorHandler receive one object:
 *   { type: 'network' | 'server', message: string }
 *
 * They are called ONLY for:
 *   - network errors (no response was received)
 *   - 5xx server errors
 *
 * 4xx responses are handled per-page (form validation, 404 fallback, etc.)
 * so we don't toast them globally — that would be noisy and redundant.
 */
const globalErrorHandlers = new Set();

export const registerGlobalErrorHandler = (fn) => {
  globalErrorHandlers.add(fn);
  return () => globalErrorHandlers.delete(fn);
};

const fireGlobalHandlers = (payload) => {
  for (const fn of globalErrorHandlers) {
    try {
      fn(payload);
    } catch {
      // Never let a faulty handler take down the request pipeline.
    }
  }
};

api.interceptors.response.use(
  (response) => response,
  (err) => {
    // Network error: no response at all
    if (err?.request && !err?.response) {
      fireGlobalHandlers({
        type: 'network',
        message: 'Network error — please check your connection',
      });
    } else if (err?.response?.status >= 500) {
      fireGlobalHandlers({
        type: 'server',
        message: err.response.data?.message || 'Server error — please try again',
      });
    }
    return Promise.reject(err);
  }
);

export default api;
