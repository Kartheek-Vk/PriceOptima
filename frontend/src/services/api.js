import axios from 'axios';

const normalizeBaseUrl = (value) => {
  const origin = (value || 'http://localhost:5000').replace(/\/$/, '');
  if (origin.endsWith('/api') || origin.endsWith('/api/v1')) {
    return origin;
  }

  return `${origin}/api`;
};

const api = axios.create({
  baseURL: normalizeBaseUrl(import.meta.env.VITE_API_URL),
  timeout: 15000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('priceoptima-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    error.message = error.response?.data?.message || error.message || 'Request failed';
    return Promise.reject(error);
  }
);

export const apiClient = {
  auth: {
    register: (payload) => api.post('/auth/register', payload),
    login: (payload) => api.post('/auth/login', payload),
    me: () => api.get('/auth/me'),
    forgotPassword: (payload) => api.post('/auth/forgot-password', payload),
    resetPassword: (payload) => api.post('/auth/reset-password', payload)
  },
  products: {
    list: (params) => api.get('/products', { params }),
    create: (payload) => api.post('/products', payload),
    update: (id, payload) => api.put(`/products/${id}`, payload),
    remove: (id) => api.delete(`/products/${id}`)
  },
  analytics: {
    dashboard: (params) => api.get('/analytics/dashboard', { params }),
    trends: (params) => api.get('/analytics/trends', { params }),
    trendsJob: (payload) => api.post('/analytics/trends/jobs', payload)
  },
  demand: {
    predict: (payload) => api.post('/demand/predict', payload)
  },
  ai: {
    predictDemand: (payload) => api.post('/ai/predict-demand', payload),
    recommendPrice: (payload) => api.post('/ai/recommend-price', payload),
    predictions: (params) => api.get('/ai/predictions', { params })
  },
  pricing: {
    optimize: (payload) => api.post('/pricing/optimize', payload)
  },
  inventory: {
    analyze: (payload) => api.post('/inventory/analyze', payload)
  },
  profit: {
    optimize: (payload) => api.post('/profit/optimize', payload)
  },
  alerts: {
    list: (params) => api.get('/alerts', { params }),
    markRead: (id) => api.patch(`/alerts/${id}/read`),
    scan: () => api.post('/alerts/scan', {})
  },
  chat: {
    send: (payload) => api.post('/chat', payload),
    conversations: (params) => api.get('/chat/conversations', { params }),
    messages: (conversationId, params) => api.get(`/chat/conversations/${conversationId}/messages`, { params })
  },
  predictions: {
    list: (params) => api.get('/predictions', { params })
  },
  settings: {
    get: () => api.get('/settings'),
    update: (payload) => api.put('/settings', payload)
  },
  datasets: {
    create: (payload) => api.post('/datasets', payload),
    generate: (payload) => api.post('/datasets/generate', payload),
    list: (params) => api.get('/datasets', { params }),
    listGenerated: (params) => api.get('/datasets/generated', { params }),
    confirm: (id) => api.put(`/datasets/${id}/confirm`),
    remove: (id) => api.delete(`/datasets/${id}`),
    analyze: (payload) => api.post('/datasets/analyze', payload),
    download: (id) => api.get(`/datasets/${id}/download`, { responseType: 'blob' })
  },
  jobs: {
    get: (id) => api.get(`/jobs/${id}`)
  }
};

export default api;
