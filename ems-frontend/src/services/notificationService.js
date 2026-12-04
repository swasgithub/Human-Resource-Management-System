
import api from './api';

export const getMyNotifications = (page = 0, size = 20) =>
  api.get('/api/notifications', { params: { page, size } });

export const getMyUnreadNotifications = () =>
  api.get('/api/notifications/unread');

export const getUnreadCount = () =>
  api.get('/api/notifications/unread-count');

export const markAsRead = (id) =>
  api.put(`/api/notifications/${id}/read`);

export const markAllAsRead = () =>
  api.put('/api/notifications/read-all');

export const deleteNotification = (id) =>
  api.delete(`/api/notifications/${id}`);

export const deleteAllNotifications = () =>
  api.delete('/api/notifications');
