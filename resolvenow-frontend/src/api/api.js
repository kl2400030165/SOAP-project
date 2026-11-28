import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

// Request interceptor – attach JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor – handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ============================================
// Auth API
// ============================================
export const authAPI = {
  login: (data) => api.post('/api/auth/login', data),
  register: (data) => api.post('/api/auth/register', data),
  getMe: () => api.get('/api/auth/me'),
  getAllUsers: () => api.get('/api/auth/users'),
}

// ============================================
// Complaints API
// ============================================
export const complaintsAPI = {
  getAll: (params) => api.get('/api/complaints', { params }),
  getById: (id) => api.get(`/api/complaints/${id}`),
  getMyComplaints: () => api.get('/api/complaints/my'),
  create: (data) => api.post('/api/complaints', data),
  update: (id, data) => api.put(`/api/complaints/${id}`, data),
  updateStatus: (id, data) => api.patch(`/api/complaints/${id}/status`, data),
  delete: (id) => api.delete(`/api/complaints/${id}`),
  getStats: () => api.get('/api/complaints/stats'),
  getStream: (userId) => {
    const token = localStorage.getItem('token')
    return new EventSource(`${API_BASE_URL}/api/complaints/stream/${userId}?token=${token}`)
  },
}

// ============================================
// Assignments API
// ============================================
export const assignmentsAPI = {
  getAll: () => api.get('/api/assignments'),
  getById: (id) => api.get(`/api/assignments/${id}`),
  getByComplaint: (complaintId) => api.get(`/api/assignments/complaint/${complaintId}`),
  getByAgent: (agentId) => api.get(`/api/assignments/agent/${agentId}`),
  autoAssign: (data) => api.post('/api/assignments/auto', data),
  createManual: (data) => api.post('/api/assignments', data),
  updateStatus: (id, data) => api.patch(`/api/assignments/${id}/status`, data),
  delete: (id) => api.delete(`/api/assignments/${id}`),
}

// ============================================
// Notifications API
// ============================================
export const notificationsAPI = {
  getUserNotifications: (userId) => api.get(`/api/notifications/user/${userId}`),
  getUnread: (userId) => api.get(`/api/notifications/user/${userId}/unread`),
  getUnreadCount: (userId) => api.get(`/api/notifications/user/${userId}/unread/count`),
  markAsRead: (id) => api.patch(`/api/notifications/${id}/read`),
  markAllAsRead: (userId) => api.patch(`/api/notifications/user/${userId}/read-all`),
  delete: (id) => api.delete(`/api/notifications/${id}`),
  subscribeSSE: (userId) => {
    const token = localStorage.getItem('token')
    return new EventSource(`${API_BASE_URL}/api/notifications/subscribe/${userId}`)
  },
}

export default api
