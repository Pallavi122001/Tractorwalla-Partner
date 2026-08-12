import api from './index';
import { useAuthStore } from '@store/useAuthStore';
import { Platform } from 'react-native';

export interface NotificationItem {
  id?: string;
  _id?: string;
  title: string;
  body?: string;
  message?: string;
  desc?: string;
  isRead?: boolean;
  read?: boolean;
  createdAt?: string;
  updatedAt?: string;
  data?: any;
  type?: string;
  [key: string]: any;
}

export interface NotificationsResponse {
  success?: boolean;
  data?: any;
  notifications?: NotificationItem[];
  [key: string]: any;
}

export interface UnreadCountResponse {
  success?: boolean;
  data?: any;
  count?: number;
  unreadCount?: number;
  [key: string]: any;
}

export const getRolePath = (role?: string): string => {
  const currentRole = role || useAuthStore.getState().user?.role;
  if (currentRole === 'supplier') {
    return 'supplier';
  }
  return 'service-engineer';
};

// ==========================================
// 1. Supplier Notification APIs (7 Endpoints)
// ==========================================
export const supplierNotificationApi = {
  // 1. List Notifications
  getNotifications: (page: number = 1, limit: number = 10): Promise<NotificationsResponse> =>
    api.get(`/api/v1/supplier/notifications?page=${page}&limit=${limit}`),

  // 2. List Unread Notifications
  getUnreadNotifications: (page: number = 1, limit: number = 10): Promise<NotificationsResponse> =>
    api.get(`/api/v1/supplier/notifications?page=${page}&limit=${limit}&unread=true`),

  // 3. Get Unread Notification Count
  getUnreadCount: (): Promise<UnreadCountResponse> =>
    api.get('/api/v1/supplier/notifications/unread-count'),

  // 4. Mark Notification as Read
  markAsRead: (notificationId: string): Promise<any> =>
    api.patch(`/api/v1/supplier/notifications/${notificationId}/read`),

  // 5. Mark All Notifications as Read
  markAllAsRead: (): Promise<any> =>
    api.patch('/api/v1/supplier/notifications/read-all'),

  // 6. Register FCM Token
  registerFcmToken: (token: string, deviceType: string = Platform.OS): Promise<any> =>
    api.post('/api/v1/supplier/notifications/fcm-token', { token, deviceType }),

  // 7. Delete FCM Token
  deleteFcmToken: (token?: string): Promise<any> =>
    api.delete('/api/v1/supplier/notifications/fcm-token', { data: { token } }),
};

// ================================================
// 2. Service Engineer Notification APIs (7 Endpoints)
// ================================================
export const serviceEngineerNotificationApi = {
  // 1. List Notifications
  getNotifications: (page: number = 1, limit: number = 10): Promise<NotificationsResponse> =>
    api.get(`/api/v1/service-engineer/notifications?page=${page}&limit=${limit}`),

  // 2. List Unread Notifications
  getUnreadNotifications: (page: number = 1, limit: number = 10): Promise<NotificationsResponse> =>
    api.get(`/api/v1/service-engineer/notifications?page=${page}&limit=${limit}&unread=true`),

  // 3. Get Unread Notification Count
  getUnreadCount: (): Promise<UnreadCountResponse> =>
    api.get('/api/v1/service-engineer/notifications/unread-count'),

  // 4. Mark Notification as Read
  markAsRead: (notificationId: string): Promise<any> =>
    api.patch(`/api/v1/service-engineer/notifications/${notificationId}/read`),

  // 5. Mark All Notifications as Read
  markAllAsRead: (): Promise<any> =>
    api.patch('/api/v1/service-engineer/notifications/read-all'),

  // 6. Register FCM Token
  registerFcmToken: (token: string, deviceType: string = Platform.OS): Promise<any> =>
    api.post('/api/v1/service-engineer/notifications/fcm-token', { token, deviceType }),

  // 7. Delete FCM Token
  deleteFcmToken: (token?: string): Promise<any> =>
    api.delete('/api/v1/service-engineer/notifications/fcm-token', { data: { token } }),
};

// ==========================================
// 3. Dynamic Unified Notification API
// ==========================================
export const notificationApi = {
  getNotifications: (params?: { page?: number; limit?: number; unread?: boolean }): Promise<NotificationsResponse> => {
    const rolePath = getRolePath();
    const page = params?.page ?? 1;
    const limit = params?.limit ?? 10;
    const unread = params?.unread ? '&unread=true' : '';
    return api.get(`/api/v1/${rolePath}/notifications?page=${page}&limit=${limit}${unread}`);
  },


  getUnreadCount: (): Promise<UnreadCountResponse> => {
    const rolePath = getRolePath();
    return api.get(`/api/v1/${rolePath}/notifications/unread-count`);
  },

  markAsRead: (notificationId: string): Promise<any> => {
    const rolePath = getRolePath();
    return api.patch(`/api/v1/${rolePath}/notifications/${notificationId}/read`);
  },

  markAllAsRead: (): Promise<any> => {
    const rolePath = getRolePath();
    return api.patch(`/api/v1/${rolePath}/notifications/read-all`);
  },

  registerFcmToken: (token: string, deviceType: string = Platform.OS, role?: string): Promise<any> => {
    const rolePath = getRolePath(role);
    return api.post(`/api/v1/${rolePath}/notifications/fcm-token`, { token, deviceType });
  },

  deleteFcmToken: async (token?: string, role?: string, authToken?: string): Promise<any> => {
    const rolePath = getRolePath(role);
    const config: any = { data: { token } };
    if (authToken) {
      config.headers = { Authorization: `Bearer ${authToken}` };
    }
    try {
      return await api.delete(`/api/v1/${rolePath}/notifications/fcm-token`, config);
    } catch {
      return await api.post(`/api/v1/${rolePath}/notifications/fcm-token`, { token: '' }, config);
    }
  },
};
