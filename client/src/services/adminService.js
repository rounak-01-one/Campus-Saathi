import api from './api';

const adminService = {
  // Metrics & overview
  getMetrics: async () => {
    const res = await api.get('/admin/metrics');
    return res.data.data;
  },

  // FAQs
  getFaqs: async () => {
    const res = await api.get('/admin/faqs');
    return res.data.data;
  },
  createFaq: async (data) => {
    const res = await api.post('/admin/faqs', data);
    return res.data.data;
  },
  updateFaq: async (id, data) => {
    const res = await api.put(`/admin/faqs/${id}`, data);
    return res.data.data;
  },
  deleteFaq: async (id) => {
    const res = await api.delete(`/admin/faqs/${id}`);
    return res.data;
  },

  // Events
  getEvents: async () => {
    const res = await api.get('/admin/events');
    return res.data.data;
  },
  createEvent: async (data) => {
    const res = await api.post('/admin/events', data);
    return res.data.data;
  },
  updateEvent: async (id, data) => {
    const res = await api.put(`/admin/events/${id}`, data);
    return res.data.data;
  },
  deleteEvent: async (id) => {
    const res = await api.delete(`/admin/events/${id}`);
    return res.data;
  },

  // Notifications
  getNotifications: async () => {
    const res = await api.get('/admin/notifications');
    return res.data.data;
  },
  broadcastNotification: async (data) => {
    const res = await api.post('/admin/notifications', data);
    return res.data.data;
  },
  deleteNotification: async (id) => {
    const res = await api.delete(`/admin/notifications/${id}`);
    return res.data;
  },

  // Resources
  getResources: async () => {
    const res = await api.get('/admin/resources');
    return res.data.data;
  },
  createResource: async (data) => {
    const res = await api.post('/admin/resources', data);
    return res.data.data;
  },
  deleteResource: async (id) => {
    const res = await api.delete(`/admin/resources/${id}`);
    return res.data;
  },

  // Feedback
  getFeedback: async (status) => {
    const params = status ? { status } : {};
    const res = await api.get('/admin/feedback', { params });
    return res.data.data;
  },
  updateFeedbackStatus: async (id, status, adminNotes) => {
    const res = await api.patch(`/admin/feedback/${id}`, { status, adminNotes });
    return res.data.data;
  },
  deleteFeedback: async (id) => {
    const res = await api.delete(`/admin/feedback/${id}`);
    return res.data;
  },

  // Senior Tips
  getSeniorTips: async () => {
    const res = await api.get('/admin/tips');
    return res.data.data;
  },
  toggleTipApproval: async (id) => {
    const res = await api.patch(`/admin/tips/${id}/toggle`);
    return res.data.data;
  },
  setTipStatus: async (id, isApproved) => {
    const res = await api.patch(`/admin/tips/${id}/status`, { isApproved });
    return res.data.data;
  },
  deleteSeniorTip: async (id) => {
    const res = await api.delete(`/admin/tips/${id}`);
    return res.data;
  },

  // Students ERP
  getStudents: async (params = {}) => {
    const res = await api.get('/admin/students', { params });
    return res.data.data;
  },
  getStudentDetails: async (id) => {
    const res = await api.get(`/admin/students/${id}`);
    return res.data.data;
  },
};

export default adminService;
