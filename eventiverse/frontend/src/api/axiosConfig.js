import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5001/api";

const storedToken = localStorage.getItem("token");
if (storedToken) {
  axios.defaults.headers.common["Authorization"] = `Bearer ${storedToken}`;
}

axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const authAPI = {
  register: (data) => axios.post(`${API_URL}/auth/register`, data),
  verifyEmail: (token) => axios.post(`${API_URL}/auth/verify-email`, { token }),
  login: (data) => axios.post(`${API_URL}/auth/login`, data),
  logout: () => axios.get(`${API_URL}/auth/logout`),
};

// Event APIs
export const eventAPI = {
  createEvent: (data) => axios.post(`${API_URL}/events`, data),
  getEvents: (params) => axios.get(`${API_URL}/events`, { params }),
  getEventFilters: (params) =>
    axios.get(`${API_URL}/events/filters`, { params }),
  getEvent: (id) => axios.get(`${API_URL}/events/${id}`),
  getMyCreatedEvents: () => axios.get(`${API_URL}/events/my-created`),
  getFacultyPendingEvents: () => axios.get(`${API_URL}/events/faculty/pending`),
  getFacultyApprovedEvents: () =>
    axios.get(`${API_URL}/events/faculty/approved`),
  approveEvent: (id, data) =>
    axios.put(`${API_URL}/events/${id}/approval`, data),
  updateEventContent: (id, data) =>
    axios.put(`${API_URL}/events/${id}/content`, data),
  updateFeedbackOpen: (id, data) =>
    axios.put(`${API_URL}/events/${id}/feedback-open`, data),
  deleteEvent: (id) => axios.delete(`${API_URL}/events/${id}`),
};

// Registration APIs
export const registrationAPI = {
  registerEvent: (data) => axios.post(`${API_URL}/registrations`, data),
  getMyEvents: () => axios.get(`${API_URL}/registrations/my-events`),
  cancelRegistration: (id) => axios.delete(`${API_URL}/registrations/${id}`),
  getEventRegistrations: (eventId) =>
    axios.get(`${API_URL}/registrations/event/${eventId}`),
};

// Attendance APIs
export const attendanceAPI = {
  markAttendance: (data) => axios.post(`${API_URL}/attendance`, data),
  getAttendance: (eventId) => axios.get(`${API_URL}/attendance/${eventId}`),
};

// Feedback APIs
export const feedbackAPI = {
  submitFeedback: (data) => axios.post(`${API_URL}/feedback`, data),
  getEventFeedback: (eventId) => axios.get(`${API_URL}/feedback/${eventId}`),
};

// Report APIs
export const reportAPI = {
  generateAutoReport: (data) => axios.post(`${API_URL}/reports/auto`, data),
  generateManualReport: (data) => axios.post(`${API_URL}/reports/manual`, data),
  getEventReports: (eventId) =>
    axios.get(`${API_URL}/reports/event/${eventId}`),
};

// User APIs
export const userAPI = {
  getAllUsers: (params) => axios.get(`${API_URL}/users`, { params }),
  getUserProfile: (id) => axios.get(`${API_URL}/users/${id}`),
  updateUserProfile: (id, data) => axios.put(`${API_URL}/users/${id}`, data),
};

// Notification APIs
export const notificationAPI = {
  getNotifications: (unreadOnly = false) =>
    axios.get(`${API_URL}/notifications`, {
      params: { unreadOnly },
    }),
  getUnreadCount: () => axios.get(`${API_URL}/notifications/unread/count`),
  markAsRead: (id) => axios.put(`${API_URL}/notifications/${id}/read`),
  markAllAsRead: () => axios.put(`${API_URL}/notifications/mark/all/read`),
  deleteNotification: (id) => axios.delete(`${API_URL}/notifications/${id}`),
};

// Chatbot API
export const chatbotAPI = {
  chat: (query) => axios.post(`${API_URL}/chat`, { query }),
};
