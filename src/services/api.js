import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  verify: () => api.get('/auth/verify'),
};

// Users API
export const usersAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  updateSettings: (settings) => api.put('/users/settings', settings),
  updateLocation: (location) => api.put('/users/location', location),
  searchUsers: (query, limit = 20) => api.get(`/users/search?q=${query}&limit=${limit}`),
  getUser: (identifier) => api.get(`/users/${identifier}`),
  sendFriendRequest: (userId) => api.post(`/users/${userId}/friend-request`),
  handleFriendRequest: (requestId, action) => api.put(`/users/friend-request/${requestId}`, { action }),
  removeFriend: (friendId) => api.delete(`/users/friend/${friendId}`),
  blockUser: (userId) => api.post(`/users/${userId}/block`),
  unblockUser: (userId) => api.delete(`/users/block/${userId}`),
  getBlockedUsers: () => api.get('/users/blocked/list'),
};

// Chats API
export const chatsAPI = {
  getChats: () => api.get('/chats'),
  createDirectChat: (userId) => api.post('/chats/direct', { userId }),
  createGroupChat: (name, participants, description) => api.post('/chats/group', { name, participants, description }),
  getChatDetails: (chatId) => api.get(`/chats/${chatId}`),
  updateGroupChat: (chatId, data) => api.put(`/chats/${chatId}`, data),
  leaveChat: (chatId) => api.delete(`/chats/${chatId}`),
};

// Messages API
export const messagesAPI = {
  getMessages: (chatId, page = 1, limit = 50) => api.get(`/messages/chat/${chatId}?page=${page}&limit=${limit}`),
  sendMessage: (messageData) => api.post('/messages', messageData),
  markAsRead: (messageId) => api.put(`/messages/${messageId}/read`),
  addReaction: (messageId, emoji) => api.post(`/messages/${messageId}/reaction`, { emoji }),
  removeReaction: (messageId) => api.delete(`/messages/${messageId}/reaction`),
  deleteMessage: (messageId) => api.delete(`/messages/${messageId}`),
};

// Stories API
export const storiesAPI = {
  getStories: () => api.get('/stories'),
  getDiscoverStories: (page = 1, limit = 20) => api.get(`/stories/discover?page=${page}&limit=${limit}`),
  createStory: (storyData) => api.post('/stories', storyData),
  getStoryDetails: (storyId) => api.get(`/stories/${storyId}`),
  getStoryViewers: (storyId) => api.get(`/stories/${storyId}/viewers`),
  deleteStory: (storyId) => api.delete(`/stories/${storyId}`),
  getUserStories: () => api.get('/stories/user/mine'),
};

// Uploads API
export const uploadsAPI = {
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return api.post('/uploads/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  uploadStory: (file) => {
    const formData = new FormData();
    formData.append('story', file);
    return api.post('/uploads/story', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  uploadMessage: (file) => {
    const formData = new FormData();
    formData.append('message', file);
    return api.post('/uploads/message', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  uploadMultiple: (files) => {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    return api.post('/uploads/multiple', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  deleteFile: (filename, type = 'general') => api.delete(`/uploads/${filename}?type=${type}`),
  getFileInfo: (filename, type = 'general') => api.get(`/uploads/info/${filename}?type=${type}`),
};

// Map/Location API
export const mapAPI = {
  getFriendsLocations: () => api.get('/map/friends'),
  shareLocation: (latitude, longitude, duration = 3600) => api.post('/map/share', { latitude, longitude, duration }),
  stopSharingLocation: () => api.post('/map/stop-sharing'),
  getNearbyStories: (latitude, longitude, radius = 5) => api.get(`/map/nearby-stories?latitude=${latitude}&longitude=${longitude}&radius=${radius}`),
  getLocationStatus: () => api.get('/map/status'),
};

export default api;