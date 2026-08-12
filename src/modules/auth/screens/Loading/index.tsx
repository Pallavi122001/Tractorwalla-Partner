import React, { useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '@navigation/NavigationTypes';
import { useTheme } from '@theme';
import { AppLogoImage } from '@images';
import { View, StatusBar } from '@components';
import { useAuthStore } from '@store/useAuthStore';
import { createStyles } from './styles';
import { serviceEngineerApi } from '../../../../shared/services/api/serviceEngineer.api';
import { supplierApi } from '../../../../shared/services/api/supplier.api';
import {
  checkAndFetchInitialNotification,
  consumeInitialNotification,
  resolveNotificationTarget,
} from '../../../../shared/utils/notificationService';

const LoadingScreen = () => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const token = useAuthStore(state => state.token);
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);
  const updateUser = useAuthStore(state => state.updateUser);

  useEffect(() => {
    const checkOnboardingAndRedirect = async () => {
      if (!token || !user || !user.phone) {
        logout();
        navigation.replace('Login');
        return;
      }


      const role = user.role || 'service_engineer';
      let appStatus = user.applicationStatus;
      let isCompleted = user.onboardingCompleted;

      try {
        if (role === 'supplier') {
          const res = await supplierApi.getOnboardingStatus();
          if (res) {
            // Check both nested object and root level keys from the API response
            appStatus = res.supplier?.applicationStatus || res.applicationStatus || appStatus;
            isCompleted = res.supplier?.onboardingCompleted !== undefined 
              ? res.supplier.onboardingCompleted 
              : (res.onboardingCompleted !== undefined ? res.onboardingCompleted : isCompleted);
            
            if (res.supplier) {
              updateUser(res.supplier);
            } else {
              updateUser({
                applicationStatus: appStatus,
                onboardingCompleted: isCompleted,
              });
            }
          }
        } else {
          const res = await serviceEngineerApi.getOnboardingStatus();
          if (res) {
            // Check both nested object and root level keys from the API response
            appStatus = res.serviceEngineer?.applicationStatus || res.applicationStatus || appStatus;
            isCompleted = res.serviceEngineer?.onboardingCompleted !== undefined 
              ? res.serviceEngineer.onboardingCompleted 
              : (res.onboardingCompleted !== undefined ? res.onboardingCompleted : isCompleted);

            if (res.serviceEngineer) {
              updateUser(res.serviceEngineer);
            } else {
              updateUser({
                applicationStatus: appStatus,
                onboardingCompleted: isCompleted,
              });
            }
          }
        }
      } catch (err) {
        console.error("Failed to check onboarding status on load:", err);
      }

      // REDIRECTION LOGIC BASED ON STATUSES:
      // 1. If approved, user can access operational flows (or target screen if launched via notification).
      if (appStatus === 'approved') {
        const initialData = await checkAndFetchInitialNotification();
        if (initialData) {
          consumeInitialNotification();
          const target = resolveNotificationTarget(initialData);
          console.log('🚀 [LoadingScreen] Direct navigation from initial notification to:', target);
          if (target.screen === 'Main') {
            navigation.reset({
              index: 0,
              routes: [{ name: 'Main', params: target.params }],
            });
          } else {
            navigation.reset({
              index: 1,
              routes: [
                { name: 'Main' },
                { name: target.screen as any, params: target.params },
              ],
            });
          }
        } else {
          navigation.replace('Main', { screen: 'Home' });
        }
      } 
      // 2. If explicitly pending review, always show pending approval.
      else if (appStatus === 'pending_review') {
        navigation.replace('PendingApproval', { role });
      } 
      // 3. If rejected, they must redo/start fresh, so log them out and send them to Login.
      else if (appStatus === 'rejected') {
        logout();
        navigation.replace('Login');
      } 
      // 4. If status is pending or in_progress, check if they completed the full onboarding steps.
      else if (appStatus === 'pending' || appStatus === 'in_progress') {
        if (isCompleted) {
          navigation.replace('PendingApproval', { role });
        } else {
          // If onboarding is incomplete, they need to log in and do onboarding from basic profile
          logout();
          navigation.replace('Login');
        }
      } 
      // 5. Default fallback: log out and send to login
      else {
        logout();
        navigation.replace('Login');
      }
    };

    checkOnboardingAndRedirect();
  }, [navigation, logout, token, user, updateUser]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <View style={styles.container}>
        <View style={styles.logoWrapper}>
          <AppLogoImage width={150} height={150} />
        </View>
      </View>
    </SafeAreaView>
  );
};

export default LoadingScreen;
