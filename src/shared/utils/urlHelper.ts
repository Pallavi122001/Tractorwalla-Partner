import { BASE_URL } from '@api';
export const getAbsoluteUrl = (url: string | null | undefined): string => {
  if (!url) return '';
  if (url.startsWith('http://')) {
    url = url.replace('http://', 'https://');
  }

  if (
    url.startsWith('https://') ||
    url.startsWith('file://') ||
    url.startsWith('data:')
  ) {
    return url;
  }
  const cleanUrl = url.startsWith('/') ? url.substring(1) : url;
  return `${BASE_URL}/${cleanUrl}`;
};

export const handleBannerNavigation = (url?: string, navigation?: any) => {
  if (!url || typeof url !== 'string') return;
  const trimmedUrl = url.trim();
  if (!trimmedUrl) return;

  const isExternal =
    trimmedUrl.startsWith('http://') ||
    trimmedUrl.startsWith('https://') ||
    trimmedUrl.startsWith('www.');

  if (isExternal) {
    const targetUrl = trimmedUrl.startsWith('www.') ? `https://${trimmedUrl}` : trimmedUrl;
    const { Linking } = require('react-native');
    Linking.openURL(targetUrl).catch((err: any) => {
      console.warn('Failed to open external banner URL in browser:', targetUrl, err);
    });
  } else if (navigation) {
    try {
      navigation.navigate(trimmedUrl);
    } catch (err) {
      console.warn('Failed to navigate internally to screen:', trimmedUrl, err);
    }
  }
};

