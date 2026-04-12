import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Attach token to every request if available
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const registerUser = (userData) => API.post('/register', userData);
export const loginUser = (credentials) => API.post('/login', credentials);
export const forgotPassword = (data) => API.post('/forgot-password', data);
export const resetPassword = (data) => API.post('/reset-password', data);
export const verifyEmail = (data) => API.post('/verify-email', data);
export const resendVerificationCode = (data) => API.post('/resend-code', data);

// Profile / Settings APIs
export const getProfile = () => API.get('/profile');
export const updateProfile = (data) => API.put('/profile', data);
export const changePassword = (data) => API.put('/profile/password', data);
export const uploadAvatar = (formData) => API.post('/profile/avatar', formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});

// Dashboard
export const getDashboardStats = () => API.get('/dashboard/stats');
export const getDashboardCharts = () => API.get('/dashboard/charts');

// Notification APIs
export const getNotifications = (limit = 20) => API.get(`/notifications?limit=${limit}`);
export const getUnreadCount = () => API.get('/notifications/unread-count');
export const markNotificationRead = (id) => API.put(`/notifications/${id}/read`);
export const markAllNotificationsRead = () => API.put('/notifications/read-all');

// Room APIs
export const addRoom = (roomData) => API.post('/rooms', roomData);
export const getRooms = () => API.get('/rooms');
export const updateRoom = (id, data) => API.put(`/rooms/${id}`, data);
export const deleteRoom = (id) => API.delete(`/rooms/${id}`);

// Student APIs
export const addStudent = (data) => API.post('/students', data);
export const getStudents = () => API.get('/students');
export const updateStudent = (id, data) => API.put(`/students/${id}`, data);
export const deleteStudent = (id) => API.delete(`/students/${id}`);
export const getMyProfile = () => API.get('/students/me');

// Payment APIs
export const addPayment = (data) => API.post('/payments', data);
export const getPayments = () => API.get('/payments');
export const getPaymentStats = () => API.get('/payments/stats');
export const getMyPayments = (studentId) => API.get(`/payments/student/${studentId}`);
export const updatePayment = (id, data) => API.put(`/payments/${id}`, data);
export const deletePayment = (id) => API.delete(`/payments/${id}`);

// Complaint APIs
export const addComplaint = (data) => API.post('/complaints', data);
export const getComplaints = () => API.get('/complaints');
export const getMyComplaints = () => API.get('/complaints/me');
export const updateComplaint = (id, data) => API.put(`/complaints/${id}`, data);
export const deleteComplaint = (id) => API.delete(`/complaints/${id}`);

// Attendance APIs
export const markAttendance = (data) => API.post('/attendance', data);
export const getAttendanceByDate = (date) => API.get(`/attendance?date=${date}`);
export const getMyAttendance = (studentId) => API.get(`/attendance/student/${studentId}`);

// Export APIs
export const exportMyData = () => API.get('/profile/export');
export const exportStudentsData = () => API.get('/students/export');

// Room Swap APIs
export const createSwapRequest = (data) => API.post('/room-swaps', data);
export const getSwapRequests = () => API.get('/room-swaps');
export const getMySwapRequests = () => API.get('/room-swaps/me');
export const updateSwapRequest = (id, data) => API.put(`/room-swaps/${id}`, data);
export const deleteSwapRequest = (id) => API.delete(`/room-swaps/${id}`);

// Mess Menu APIs
export const getMessMenu = () => API.get('/mess-menu');
export const addMessMenuItem = (data) => API.post('/mess-menu', data);
export const updateMessMenuItem = (id, data) => API.put(`/mess-menu/${id}`, data);
export const deleteMessMenuItem = (id) => API.delete(`/mess-menu/${id}`);
export const submitMealFeedback = (data) => API.post('/mess-menu/feedback', data);
export const getMealFeedback = () => API.get('/mess-menu/feedback');
export const getMealFeedbackStats = () => API.get('/mess-menu/feedback/stats');

// Visitor Log APIs
export const addVisitor = (data) => API.post('/visitors', data);
export const getVisitors = () => API.get('/visitors');
export const checkoutVisitor = (id) => API.put(`/visitors/${id}/checkout`);
export const deleteVisitorLog = (id) => API.delete(`/visitors/${id}`);

// Announcement APIs
export const createAnnouncement = (data) => API.post('/announcements', data);
export const getAnnouncements = () => API.get('/announcements');
export const updateAnnouncement = (id, data) => API.put(`/announcements/${id}`, data);
export const deleteAnnouncement = (id) => API.delete(`/announcements/${id}`);

// Maintenance Request APIs
export const createMaintenanceRequest = (data) => API.post('/maintenance', data);
export const getMaintenanceRequests = () => API.get('/maintenance');
export const getMyMaintenanceRequests = () => API.get('/maintenance/me');
export const updateMaintenanceRequest = (id, data) => API.put(`/maintenance/${id}`, data);
export const deleteMaintenanceRequest = (id) => API.delete(`/maintenance/${id}`);

// Leave Request APIs
export const createLeaveRequest = (data) => API.post('/leaves', data);
export const getLeaveRequests = () => API.get('/leaves');
export const getMyLeaveRequests = () => API.get('/leaves/me');
export const updateLeaveRequest = (id, data) => API.put(`/leaves/${id}`, data);
export const deleteLeaveRequest = (id) => API.delete(`/leaves/${id}`);

// Message / Chat APIs
export const sendMessage = (data) => API.post('/messages', data);
export const getChatList = () => API.get('/messages/chats');
export const getContacts = () => API.get('/messages/contacts');
export const getConversation = (userId) => API.get(`/messages/${userId}`);

// Room Inspection APIs
export const createInspection = (data) => API.post('/inspections', data);
export const getInspections = () => API.get('/inspections');
export const updateInspection = (id, data) => API.put(`/inspections/${id}`, data);
export const deleteInspection = (id) => API.delete(`/inspections/${id}`);

// SOS Alerts
export const triggerSOS = (data) => API.post('/sos', data);
export const getSOSAlerts = () => API.get('/sos');
export const getActiveSOSCount = () => API.get('/sos/active-count');
export const resolveSOS = (id) => API.put(`/sos/${id}/resolve`);

export default API;

