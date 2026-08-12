import { useEffect, useRef } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { onlineManager } from '@tanstack/react-query';
import { useNetworkStore } from '@store/useNetworkStore';
import { queryClient } from '@api';

// Wire React Query's onlineManager with NetInfo
onlineManager.setEventListener((setOnline) => {
  return NetInfo.addEventListener((state) => {
    setOnline(!!state.isConnected && state.isInternetReachable !== false);
  });
});

const useNetworkMonitor = () => {
  const setNetworkState = useNetworkStore((state) => state.setNetworkState);
  const wasOfflineRef = useRef(false);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const isOffline =
        state.isConnected === false || state.isInternetReachable === false;
      const isOnline =
        state.isConnected === true && state.isInternetReachable === true;

      setNetworkState(state.isConnected, state.isInternetReachable);

      if (isOffline) {
        wasOfflineRef.current = true;
      } else if (isOnline && wasOfflineRef.current) {
        wasOfflineRef.current = false;
        // Invalidate and refetch queries when net reconnects
        queryClient.invalidateQueries();
      }
    });

    return () => {
      unsubscribe();
    };
  }, [setNetworkState]);
};

export default useNetworkMonitor;
