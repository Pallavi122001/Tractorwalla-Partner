import {
  getMessaging,
  getToken,
  deleteToken,
  registerDeviceForRemoteMessages,
  onMessage,
  setBackgroundMessageHandler,
  getInitialNotification,
  onTokenRefresh,
  RemoteMessage,
} from '@react-native-firebase/messaging';
import notifee, { AndroidImportance, EventType, AuthorizationStatus as NotifeeAuthorizationStatus } from '@notifee/react-native';
import { PermissionsAndroid, Platform } from 'react-native';
import { notificationApi } from '@api';
import { useAuthStore } from '@store/useAuthStore';
import { navigationRef } from '../../app/navigation/NavigationService';

export const DEFAULT_CHANNEL_ID = 'default';

let lastRegisteredToken: string | null = null;
let lastRegisteredRole: string | null = null;

// ==========================================
// 1. Android Channel Setup
// ==========================================
export const createNotificationChannel = async (): Promise<string> => {
  if (Platform.OS === 'android') {
    return await notifee.createChannel({
      id: DEFAULT_CHANNEL_ID,
      name: 'Default Channel',
      importance: AndroidImportance.HIGH,
      sound: 'default',
      vibration: true,
    });
  }
  return DEFAULT_CHANNEL_ID;
};

// ==========================================
// 2. Request Notification Permissions
// ==========================================
export const requestNotificationPermissions = async (): Promise<boolean> => {
  try {
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        console.log('⚠️ [NotificationService] POST_NOTIFICATIONS permission denied');
      }
    }

    // Request Notifee Permission (Modern standard for iOS & Android)
    const settings = await notifee.requestPermission();
    const enabled =
      settings.authorizationStatus === NotifeeAuthorizationStatus.AUTHORIZED ||
      settings.authorizationStatus === NotifeeAuthorizationStatus.PROVISIONAL;

    console.log('🔔 [NotificationService] Auth Status:', settings.authorizationStatus, 'Enabled:', enabled);
    return enabled;
  } catch (error) {
    console.error('❌ [NotificationService] Error requesting permissions:', error);
    return false;
  }
};


// ==========================================
// 3. Display Local Notification (Notifee)
// ==========================================
const recentDisplayedNotifications = new Map<string, number>();
const DEDUPE_WINDOW_MS = 3000;

const getNotificationDedupeId = (
  remoteMessage: RemoteMessage,
  title: string,
  body: string
): string => {
  if (remoteMessage?.data?.notificationId) {
    return String(remoteMessage.data.notificationId);
  }
  if (remoteMessage?.messageId) {
    return remoteMessage.messageId;
  }
  const bookingId = remoteMessage?.data?.bookingId;
  const type = remoteMessage?.data?.type || remoteMessage?.data?.action;
  if (bookingId) {
    return `${type || 'notif'}_${bookingId}`;
  }
  if (title || body) {
    const rawKey = `${title}_${body}`.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
    return `notif_${rawKey.substring(0, 60)}`;
  }
  return `notif_${Date.now()}`;
};

export const displayNotification = async (remoteMessage: RemoteMessage) => {
  try {
    const channelId = await createNotificationChannel();

    const title = remoteMessage.notification?.title || (remoteMessage.data?.title as string) || 'New Notification';
    const body = remoteMessage.notification?.body || (remoteMessage.data?.body as string) || 'You have a new update.';

    const notificationId = getNotificationDedupeId(remoteMessage, title, body);

    const now = Date.now();
    const lastSeen = recentDisplayedNotifications.get(notificationId);

    // Ignore duplicate notification triggered within 3-second window
    if (lastSeen && now - lastSeen < DEDUPE_WINDOW_MS) {
      console.log('⚡ [NotificationService] Skipping duplicate displayNotification call for:', notificationId);
      return;
    }

    // Clean up old entries from map periodically
    if (recentDisplayedNotifications.size > 50) {
      for (const [key, time] of recentDisplayedNotifications.entries()) {
        if (now - time > 60000) {
          recentDisplayedNotifications.delete(key);
        }
      }
    }

    recentDisplayedNotifications.set(notificationId, now);

    await notifee.displayNotification({
      id: notificationId,
      title,
      body,
      data: remoteMessage.data,
      android: {
        channelId,
        importance: AndroidImportance.HIGH,
        pressAction: {
          id: 'default',
        },
        smallIcon: 'ic_launcher',
      },
      ios: {
        sound: 'default',
      },
    });
  } catch (error) {
    console.error('❌ [NotificationService] Error displaying notification:', error);
  }
};

// ==========================================
// 4. FCM Token Synchronization & Deduplication
// ==========================================
export const syncFcmToken = async () => {
  try {
    const { token: userToken, user } = useAuthStore.getState();
    if (!userToken) {
      console.log('ℹ️ [NotificationService] Skipping FCM sync: No user token present');
      return;
    }

    // Request Notification Permission on login
    const granted = await requestNotificationPermissions();
    if (!granted) {
      console.log('⚠️ [NotificationService] FCM sync skipped: Notification permission not granted');
      return;
    }

    const currentRole = user?.role || 'service_engineer';
    const messaging = getMessaging();

    if (Platform.OS === 'ios') {
      await registerDeviceForRemoteMessages(messaging);
    }

    const fcmToken = await getToken(messaging);
    if (!fcmToken) {
      console.log('⚠️ [NotificationService] Could not retrieve FCM token');
      return;
    }

    // Deduplication check
    if (fcmToken === lastRegisteredToken && currentRole === lastRegisteredRole) {
      console.log('⚡ [NotificationService] FCM token already registered for this session:', fcmToken);
      return;
    }

    console.log(`🚀 [NotificationService] Registering FCM token for role [${currentRole}]:`, fcmToken);
    await notificationApi.registerFcmToken(fcmToken, Platform.OS, currentRole);

    lastRegisteredToken = fcmToken;
    lastRegisteredRole = currentRole;
    console.log('✅ [NotificationService] FCM Token registered successfully');
  } catch (error) {
    console.error('❌ [NotificationService] Error syncing FCM token:', error);
  }
};

export const deleteFcmToken = async (overrideToken?: string, overrideRole?: string) => {
  try {
    const { user, token } = useAuthStore.getState();
    const activeAuthToken = overrideToken || token;
    const currentRole = overrideRole || user?.role;

    let tokenToDelete = lastRegisteredToken;
    const messaging = getMessaging();

    if (!tokenToDelete) {
      try {
        tokenToDelete = await getToken(messaging);
      } catch (e) {
        // ignore if token fetch fails on logout
      }
    }

    if (tokenToDelete && activeAuthToken) {
      console.log(`🗑️ [NotificationService] Deleting FCM token from backend for role [${currentRole}]:`, tokenToDelete);
      try {
        await notificationApi.deleteFcmToken(tokenToDelete, currentRole, activeAuthToken);
        console.log('✅ [NotificationService] FCM token deleted from backend successfully');
      } catch (err) {
        console.warn('⚠️ [NotificationService] Backend token deletion notice:', err);
      }
    }

    // Explicitly delete/revoke local FCM token from Firebase Messaging SDK
    try {
      console.log('🔥 [NotificationService] Revoking local FCM device token...');
      await deleteToken(messaging);
      console.log('✅ [NotificationService] Local FCM device token revoked successfully');
    } catch (fcmErr) {
      console.warn('⚠️ [NotificationService] Local FCM deleteToken notice:', fcmErr);
    }

    lastRegisteredToken = null;
    lastRegisteredRole = null;
  } catch (error: any) {
    console.log('ℹ️ [NotificationService] Token deletion notice on logout (handled):', error?.message || error);
  }
};

// ==========================================
// 5. Handle Notification Navigation
// ==========================================
export interface NotificationTarget {
  screen: string;
  params?: any;
}

export const resolveNotificationTarget = (notification?: any, allNotifications?: any[]): NotificationTarget => {
  if (!notification) {
    return { screen: 'Main', params: { screen: 'Home' } };
  }

  const data = notification.data || notification.metadata || notification;

  const type = (notification.type || data.type || '').toLowerCase();
  const title = (notification.title || data.title || '').toLowerCase();
  const bookingId = notification.bookingId || data.bookingId || notification.metadata?.bookingId || data.metadata?.bookingId;

  // Check if earning has been credited for this specific bookingId in the notification list
  const isEarningCreditedForBooking = Boolean(
    bookingId &&
    Array.isArray(allNotifications) &&
    allNotifications.some((n: any) => {
      const nData = n.data || n.metadata || n;
      const nType = (n.type || nData.type || '').toLowerCase();
      const nTitle = (n.title || nData.title || '').toLowerCase();
      const nBookingId = n.bookingId || nData.bookingId || n.metadata?.bookingId || nData.metadata?.bookingId;
      return (
        nBookingId === bookingId &&
        (nType === 'wallet_credited' || nTitle.includes('earnings credited') || nTitle.includes('credited to your wallet'))
      );
    })
  );

  // 1. Explicit screen & params provided in payload
  if (data?.screen) {
    return {
      screen: data.screen,
      params: data.params,
    };
  }

  // 2. Map based on exact type / title from backend tables

  // --- WALLET & PAYOUTS ---
  // "type": "wallet_credited" -> Wallet tab in Main
  if (type === 'wallet_credited' || title.includes('earnings credited') || title.includes('credited to your wallet')) {
    return { screen: 'Main', params: { screen: 'Wallet' } };
  }

  // "type": "wallet_penalty" -> Penalties screen
  if (type === 'wallet_penalty' || title.includes('penalty') || title.includes('wallet penalty')) {
    return { screen: 'Penalties' };
  }

  // "type": "payout_approved" | "payout_rejected" | "payout_credited" -> PayoutStatus screen
  if (type.startsWith('payout_') || title.includes('payout')) {
    return { screen: 'PayoutStatus' };
  }

  // --- SERVICE ENGINEER & SUPPLIER PARTS / JOBS ---
  // If job is completed OR earning has ALREADY been credited for this bookingId -> Job History Detail
  if (type === 'job_completed' || title.includes('job completed') || title.includes('completed') || isEarningCreditedForBooking) {
    if (bookingId) {
      return { screen: 'JobHistoryDetail', params: { jobId: bookingId } };
    }
    return { screen: 'JobHistory' };
  }

  // "type": "parts_accepted" / "parts_delivered" / "parts_rejected" -> Job Tracking
  if (
    type === 'parts_accepted' ||
    type === 'parts_delivered' ||
    type === 'parts_rejected' ||
    title.includes('parts request accepted') ||
    title.includes('parts accepted') ||
    title.includes('parts delivered') ||
    title.includes('parts rejected')
  ) {
    if (bookingId) {
      return { screen: 'JobTracking', params: { bookingId } };
    }
    return { screen: 'JobHistory' };
  }

  // --- HOME SCREEN ROUTING ---
  // "type": "new_open_booking" / "new_part_request" / "booking_reassigned" / "booking_cancelled" / "cancel" -> Home Tab
  if (
    type === 'new_open_booking' ||
    type === 'new_part_request' ||
    type === 'booking_reassigned' ||
    type === 'booking_cancelled' ||
    type.includes('cancel') ||
    title.includes('new job available') ||
    title.includes('new parts request') ||
    title.includes('part request') ||
    title.includes('open booking') ||
    title.includes('job reassigned') ||
    title.includes('reassigned') ||
    title.includes('cancel')
  ) {
    return { screen: 'Main', params: { screen: 'Home' } };
  }

  // Generic fallback if bookingId exists
  if (bookingId) {
    return { screen: 'JobHistoryDetail', params: { jobId: bookingId } };
  }

  // Default fallback for any other notification
  return { screen: 'Main', params: { screen: 'Home' } };
};

export const handleNotificationNavigation = (data?: any) => {
  if (!navigationRef.isReady()) {
    console.log('⚠️ [NotificationService] Navigation container not ready yet');
    return;
  }

  console.log('🔀 [NotificationService] Navigating from notification tap data:', data);
  const target = resolveNotificationTarget(data);
  if (target.screen) {
    navigationRef.navigate(target.screen as any, target.params);
  } else {
    navigationRef.navigate('NotificationScreen' as any);
  }
};

let pendingInitialNotificationData: any = null;
let hasCheckedInitialNotification = false;
let initialFetchPromise: Promise<any> | null = null;

export const checkAndFetchInitialNotification = async (): Promise<any> => {
  if (hasCheckedInitialNotification) {
    return pendingInitialNotificationData;
  }

  if (initialFetchPromise) {
    return initialFetchPromise;
  }

  initialFetchPromise = (async () => {
    try {
      // 1. Check Notifee initial notification
      const notifeeInitial = await notifee.getInitialNotification();
      if (notifeeInitial?.notification?.data) {
        console.log('🚀 [NotificationService] Initial Notifee notification detected:', notifeeInitial.notification.data);
        pendingInitialNotificationData = notifeeInitial.notification.data;
        hasCheckedInitialNotification = true;
        return pendingInitialNotificationData;
      }

      // 2. Check FCM initial notification
      const messaging = getMessaging();
      const fcmInitial = await getInitialNotification(messaging);
      if (fcmInitial?.data) {
        console.log('🚀 [NotificationService] Initial FCM notification detected:', fcmInitial.data);
        pendingInitialNotificationData = fcmInitial.data;
        hasCheckedInitialNotification = true;
        return pendingInitialNotificationData;
      }
    } catch (error) {
      console.error('❌ [NotificationService] Error fetching initial notification:', error);
    } finally {
      hasCheckedInitialNotification = true;
      initialFetchPromise = null;
    }

    return null;
  })();

  return initialFetchPromise;
};

export const consumeInitialNotification = (): any => {
  const data = pendingInitialNotificationData;
  pendingInitialNotificationData = null;
  return data;
};

// ==========================================
// 6. Register Background Message Handler (Headless JS)
// ==========================================
const messagingInstance = getMessaging();
setBackgroundMessageHandler(messagingInstance, async (remoteMessage: RemoteMessage) => {
  console.log('🌙 [NotificationService] Background message received:', remoteMessage);

  // If FCM payload contains 'notification' object, Android OS / FCM SDK automatically
  // displays the system notification when app is in background/killed state.
  // We should ONLY display a local Notifee notification if it's a data-only payload (!remoteMessage.notification).
  if (!remoteMessage.notification) {
    await displayNotification(remoteMessage);
  } else {
    console.log('ℹ️ [NotificationService] System already displayed FCM notification in background.');
  }
});

// ==========================================
// 7. Setup Notification Listeners
// ==========================================
export const setupNotificationListeners = () => {
  const messaging = getMessaging();

  // Create channel on setup
  createNotificationChannel();

  // 1. Foreground FCM Message Handler
  const unsubscribeForegroundFCM = onMessage(messaging, async (remoteMessage: RemoteMessage) => {
    console.log('☀️ [NotificationService] Foreground FCM message received:', remoteMessage);
    await displayNotification(remoteMessage);
  });

  // 2. Token Refresh Handler
  const unsubscribeTokenRefresh = onTokenRefresh(messaging, async (newToken: string) => {
    console.log('🔄 [NotificationService] FCM Token refreshed:', newToken);
    lastRegisteredToken = null; // force sync
    await syncFcmToken();
  });

  // 3. Notifee Foreground Press Handler
  const unsubscribeForegroundNotifee = notifee.onForegroundEvent(({ type, detail }) => {
    if (type === EventType.PRESS) {
      console.log('👆 [NotificationService] Notifee foreground notification pressed:', detail.notification);
      handleNotificationNavigation(detail.notification?.data);
    }
  });

  // 4. Notifee Background Press Handler
  notifee.onBackgroundEvent(async ({ type, detail }) => {
    if (type === EventType.PRESS) {
      console.log('👆 [NotificationService] Notifee background notification pressed:', detail.notification);
      handleNotificationNavigation(detail.notification?.data);
    }
  });

  // 5. Eagerly Check Initial Notification (App Opened from Killed State)
  checkAndFetchInitialNotification();

  // 6. Listen to Auth Store Changes (Logout auto-cleanup & Login auto-sync)
  const unsubscribeAuthStore = useAuthStore.subscribe((state, prevState) => {
    if ((!prevState.token && state.token) || (!prevState.user && state.user && state.token)) {
      // User logged in / Auth state updated
      syncFcmToken();
    } else if (prevState.token && !state.token) {
      // User logged out
      deleteFcmToken(prevState.token, prevState.user?.role);
    }
  });

  // Initial Sync Check (Only if user is logged in)
  const { token: activeUserToken } = useAuthStore.getState();
  if (activeUserToken) {
    syncFcmToken();
  }

  return () => {
    unsubscribeForegroundFCM();
    unsubscribeTokenRefresh();
    unsubscribeForegroundNotifee();
    unsubscribeAuthStore();
  };
};

export default {
  createNotificationChannel,
  requestNotificationPermissions,
  displayNotification,
  syncFcmToken,
  deleteFcmToken,
  setupNotificationListeners,
  checkAndFetchInitialNotification,
  consumeInitialNotification,
  resolveNotificationTarget,
  handleNotificationNavigation,
};
