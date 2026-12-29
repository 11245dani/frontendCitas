import api from './axios';
import type { AppNotification, PaginatedNotifications } from '../types';

export const notificationsApi = {
  list: (page = 1) => api.get<PaginatedNotifications>('/notifications', { params: { page } }),
  unread: () => api.get<AppNotification[]>('/notifications/unread'),
  markAsRead: (id: string) => api.patch<{ message: string }>(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch<{ message: string }>('/notifications/read-all'),
  remove: (id: string) => api.delete<{ message: string }>(`/notifications/${id}`),
  clear: () => api.delete<{ message: string }>('/notifications'),
};