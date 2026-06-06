import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints
export const authAPI = {
  staffLogin: (code) => api.post('/auth/staff-login', { code }),
  adminLogin: (email, password) => api.post('/auth/admin-login', { email, password }),
  checkProfile: () => api.get('/auth/check-profile'),
  completeProfile: (data) => api.post('/auth/complete-profile', data),
  createAdmin: (data) => api.post('/auth/create-admin', data),
};

// Message endpoints
export const messagesAPI = {
  getUnacknowledged: () => api.get('/messages/unacknowledged'),
  getHistory: () => api.get('/messages/history'),
  acknowledgeMessage: (messageId, responseText) =>
    api.post('/messages/acknowledge', { message_id: messageId, response_text: responseText }),
  sendMessage: (data) => api.post('/messages/send', data),
};

// Admin endpoints
export const adminAPI = {
  generateCodes: (count) => api.post('/admin/generate-codes', { count }),
  getAllStaff: () => api.get('/admin/staff'),
  addStaff: (data) => api.post('/admin/staff', data),
  disableStaff: (staffId) => api.post('/admin/staff/disable', { staff_id: staffId }),
  getMessageTracking: (messageId) => api.get('/admin/messages/tracking', { params: { message_id: messageId } }),
  getAllMessages: () => api.get('/admin/messages'),
  sendReminder: (messageId) => api.post('/admin/messages/reminder', { message_id: messageId }),
  getClinics: () => api.get('/admin/clinics'),
  addClinic: (data) => api.post('/admin/clinics', data),
  getRoles: () => api.get('/admin/roles'),
};

// User endpoints
export const usersAPI = {
  getMe: () => api.get('/users/me'),
};

export default api;
