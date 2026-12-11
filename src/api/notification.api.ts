import { request, requestPage } from './client';
import type { AppNotification, PageParams, Paginated } from '../types';

export const getNotifications = (params: PageParams = {}): Promise<Paginated<AppNotification>> =>
  requestPage<AppNotification>({ method: 'GET', url: '/notifications', params });

export const getUnreadCount = async (): Promise<number> => {
  const d = await request<{ unreadCount: number }>({ method: 'GET', url: '/notifications/unread-count' });
  return d?.unreadCount ?? 0;
};

export const markNotificationRead = (id: number) =>
  request<unknown>({ method: 'PATCH', url: `/notifications/${id}/read` });

export const markAllNotificationsRead = () => request<unknown>({ method: 'PATCH', url: '/notifications/read-all' });
