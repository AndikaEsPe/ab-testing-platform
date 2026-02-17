import axios from 'axios';
import config from '../config';

const api = axios.create({
  baseURL: config.apiUrl,
  headers: { 'Content-Type': 'application/json' },
});

// Request Interceptor; automatically attaches JWT token to every request
api.interceptors.request.use((reqConfig) => {
  const token = localStorage.getItem('ab_auth_token');
  if (token) {
    reqConfig.headers.Authorization = `Bearer ${token}`;
  }
  return reqConfig;
});

// Response Interceptor — Handles expired tokens globally.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Don't redirect if we're already on the login endpoint
      if (!error.config.url.includes('/auth/')) {
        localStorage.removeItem('ab_auth_token');
        localStorage.removeItem('ab_auth_user');
        window.location.reload();
      }
    }
    return Promise.reject(error);
  }
);

export const testsAPI = {
  getAll: () => api.get('/tests'),
  getById: (id) => api.get(`/tests/${id}`),
  create: (data) => api.post('/tests', data),
  update: (id, data) => api.put(`/tests/${id}`, data),
  delete: (id) => api.delete(`/tests/${id}`),
  updateStatus: (id, status) => api.patch(`/tests/${id}/status`, { status }),
};

export const eventsAPI = {
  deleteByTest: (testId) => api.delete(`/events/test/${testId}`),
};

export const analyticsAPI = {
  getTestAnalytics: (testId) => api.get(`/analytics/${testId}`),
  getSummary: (testId) => api.get(`/analytics/${testId}/summary`),
  getTimeline: (testId, interval = 'hour') =>
    api.get(`/analytics/${testId}/timeline`, { params: { interval } }),
};

export const authAPI = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  verify: () => api.get('/auth/verify'),
};

export default api;