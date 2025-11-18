import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Scripts API
export const scriptsApi = {
  generate: (data) => api.post('/scripts/generate', data),
  optimizeCTA: (data) => api.post('/scripts/cta/optimize', data),
  getStructures: () => api.get('/scripts/structures'),
  getPlatforms: () => api.get('/scripts/platforms'),
};

// Hooks API
export const hooksApi = {
  generate: (data) => api.post('/hooks/generate', data),
  analyze: (hook, platform) => api.post(`/hooks/analyze?hook=${encodeURIComponent(hook)}&platform=${platform}`),
  getTips: (platform) => api.get(`/hooks/tips/${platform}`),
};

// Analytics API
export const analyticsApi = {
  store: (data) => api.post('/analytics/store', data),
  get: (scriptId) => api.get(`/analytics/${scriptId}`),
  generateFeedback: (scriptId, scriptContent, analytics) =>
    api.post(`/analytics/feedback?script_id=${scriptId}&script_content=${encodeURIComponent(scriptContent)}`, analytics),
  getSuggestions: (platform) => api.get(`/analytics/suggestions/${platform}`),
};

// Export API
export const exportApi = {
  teleprompter: (data) => api.post('/export/teleprompter', data),
  teleprompterText: (data) => api.post('/export/teleprompter/text', data),
  markdown: (content, title) =>
    api.post(`/export/markdown?title=${encodeURIComponent(title)}`, content, {
      headers: { 'Content-Type': 'text/plain' },
    }),
  srt: (content, wpm = 150) =>
    api.post(`/export/srt?words_per_minute=${wpm}`, content, {
      headers: { 'Content-Type': 'text/plain' },
    }),
};

export default api;
