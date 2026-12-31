import axios from 'axios';

export function readUser() {
  try {
    const stored = JSON.parse(sessionStorage.getItem('user'));
    return stored?.token && stored.role ? stored : null;
  } catch {
    return null;
  }
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL?.replace(/\/+$/, '') || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api'),
  timeout: 90000,
});

// Add a request interceptor to attach auth token
api.interceptors.request.use(
  (config) => {
    const user = readUser();
    if (user && user.token) {
      config.headers['Authorization'] = `Bearer ${user.token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle auth failures globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const message = error?.response?.data?.message;

    // If token is invalid/expired or user is missing, force logout to avoid repeated failures
    if (status === 401 && (message === 'Not authorized, no token' || message === 'Not authorized, token failed' || message === 'Not authorized, user not found')) {
      const current = readUser();
      if (current && error.config?.headers?.Authorization === 'Bearer ' + current.token) {
        sessionStorage.removeItem('user');
        window.location.replace('/login?role=' + encodeURIComponent(current.role));
      }
    }

    return Promise.reject(error);
  }
);

export default api;
