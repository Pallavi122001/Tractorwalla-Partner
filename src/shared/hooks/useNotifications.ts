import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationApi, NotificationItem } from '@api';
import { useAuthStore } from '@store/useAuthStore';

export const NOTIFICATION_QUERY_KEYS = {
  all: ['notifications'] as const,
  list: (role?: string, page?: number, limit?: number, unread?: boolean) =>
    ['notifications', 'list', role, page, limit, unread] as const,
  unreadCount: (role?: string) => ['notifications', 'unread-count', role] as const,
};

export interface UseNotificationsParams {
  page?: number;
  limit?: number;
  unread?: boolean;
  enabled?: boolean;
}

export const useNotifications = (params: UseNotificationsParams = {}) => {
  const { page = 1, limit = 10, unread = false, enabled = true } = params;

  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const role = user?.role || 'service_engineer';

  const query = useQuery({
    queryKey: NOTIFICATION_QUERY_KEYS.list(role, page, limit, unread),
    queryFn: async () => {
      const response = await notificationApi.getNotifications({ page, limit, unread });
      
      let list: NotificationItem[] = [];
      if (Array.isArray(response?.data?.notifications)) {
        list = response.data.notifications;
      } else if (Array.isArray(response?.data)) {
        list = response.data;
      } else if (Array.isArray(response?.notifications)) {
        list = response.notifications;
      } else if (Array.isArray(response)) {
        list = response as any;
      }

      return {
        notifications: list,
        rawResponse: response,
      };
    },
    enabled: enabled && !!token,
    staleTime: 1000 * 15, // 15 seconds
  });

  return {
    ...query,
    notifications: query.data?.notifications || [],
  };
};

export const useUnreadNotificationCount = () => {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const role = user?.role || 'service_engineer';

  return useQuery({
    queryKey: NOTIFICATION_QUERY_KEYS.unreadCount(role),
    queryFn: async () => {
      const response = await notificationApi.getUnreadCount();
      if (typeof response?.data?.unreadCount === 'number') return response.data.unreadCount;
      if (typeof response?.data?.count === 'number') return response.data.count;
      if (typeof response?.count === 'number') return response.count;
      if (typeof response?.unreadCount === 'number') return response.unreadCount;
      if (typeof response?.data === 'number') return response.data;
      return 0;
    },
    enabled: !!token,
    refetchInterval: 30000, // auto-refresh count every 30s
    staleTime: 1000 * 10,
  });
};

export const useMarkNotificationAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId: string) => notificationApi.markAsRead(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATION_QUERY_KEYS.all });
    },
  });
};

export const useMarkAllNotificationsAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationApi.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATION_QUERY_KEYS.all });
    },
  });
};
