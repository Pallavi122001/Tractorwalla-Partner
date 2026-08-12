import { getMessaging, getToken } from '@react-native-firebase/messaging';
import { PermissionsAndroid, Platform } from 'react-native';

export const getFCMToken = async (onTokenReceived?: (token: string) => void): Promise<string | null> => {
  try {
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        console.log('⚠️ [FCM] Notification permission denied');
        return null;
      }
    }

    const messaging = getMessaging();
    const token = await getToken(messaging);
    if (token) {
      console.log('🔥 [FCM] Token retrieved:', token);
      if (onTokenReceived) {
        onTokenReceived(token);
      }
      return token;
    }
  } catch (error) {
    console.error('❌ [FCM] Error fetching FCM token:', error);
  }
  return null;
};

export const initFCM = getFCMToken;
