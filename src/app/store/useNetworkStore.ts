import { create } from 'zustand';

interface NetworkState {
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
  isOffline: boolean;
  showReconnectedBanner: boolean;
  setNetworkState: (isConnected: boolean | null, isInternetReachable: boolean | null) => void;
  hideReconnectedBanner: () => void;
}

let bannerTimeout: ReturnType<typeof setTimeout> | null = null;

export const useNetworkStore = create<NetworkState>((set, get) => ({
  isConnected: true,
  isInternetReachable: true,
  isOffline: false,
  showReconnectedBanner: false,

  setNetworkState: (isConnected, isInternetReachable) => {
    const newIsOffline = isConnected === false || isInternetReachable === false;
    const wasOffline = get().isOffline;

    if (wasOffline && !newIsOffline) {
      if (bannerTimeout) clearTimeout(bannerTimeout);
      set({
        isConnected,
        isInternetReachable,
        isOffline: false,
        showReconnectedBanner: true,
      });

      bannerTimeout = setTimeout(() => {
        set({ showReconnectedBanner: false });
      }, 3000);
    } else if (newIsOffline) {
      if (bannerTimeout) clearTimeout(bannerTimeout);
      set({
        isConnected,
        isInternetReachable,
        isOffline: true,
        showReconnectedBanner: false,
      });
    } else {
      set({
        isConnected,
        isInternetReachable,
        isOffline: false,
      });
    }
  },

  hideReconnectedBanner: () => {
    if (bannerTimeout) clearTimeout(bannerTimeout);
    set({ showReconnectedBanner: false });
  },
}));
