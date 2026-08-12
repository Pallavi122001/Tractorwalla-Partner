import React, { useEffect } from 'react';
import { SafeAreaProvider, initialWindowMetrics, SafeAreaView } from 'react-native-safe-area-context';
import RootNavigator from '@navigation/RootNavigator';
import '@localization';
import { ThemeProvider } from '@theme';
import { StatusBar } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Snackbar, ErrorBoundary } from '@components';
import { useNetworkMonitor } from '@hooks';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@api';
import { useAuthStore } from '@store/useAuthStore';
import { setupNotificationListeners } from '../shared/utils/notificationService';

if (!__DEV__) {
  console.log = () => { };
  console.warn = () => { };
  console.error = () => { };
  console.info = () => { };
  console.debug = () => { };
}

function App(): React.JSX.Element {
  useNetworkMonitor();

  useEffect(() => {
    const token = useAuthStore.getState().token;
    console.log("📱 App Loaded - Active Token:", token);
    const unsubscribeNotifications = setupNotificationListeners();
    return () => {
      unsubscribeNotifications();
    };
  }, []);


  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <ThemeProvider>
          <QueryClientProvider client={queryClient}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
            <SafeAreaView
              style={{ flex: 1, backgroundColor: 'transparent' }}
              edges={['bottom']}
            >
              <ErrorBoundary>
                <RootNavigator />
              </ErrorBoundary>
            </SafeAreaView>
            <Snackbar />
          </QueryClientProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
