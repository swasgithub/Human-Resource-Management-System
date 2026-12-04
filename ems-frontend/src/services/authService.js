
import api from './api';

// Login: { email, password } — backend sets the httpOnly cookie in the response
export const login = (data) => api.post('/api/auth/login', data);

// Activate an invitation: { token, password }
export const activate = (data) => api.post('/api/auth/activate', data);

// Get current authenticated user (relies on the cookie being sent automatically)
export const getMe = () => api.get('/api/auth/me');

// Logout — backend overwrites the cookie with Max-Age=0 to delete it in the browser
export const logout = () => api.post('/api/auth/logout');

// Change password: { currentPassword, newPassword }
export const changePassword = (data) => api.put('/api/auth/change-password', data);

export const forgotPassword = (email) => api.post('/api/auth/forgot-password', { email });
export const resetPassword = (token, newPassword) => api.post('/api/auth/reset-password', { token, newPassword });
