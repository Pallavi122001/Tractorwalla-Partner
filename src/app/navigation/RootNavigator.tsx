import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '@theme';
import { RootStackParamList } from '@navigation/NavigationTypes';
import { navigationRef } from './NavigationService';

import {
  Loading,
  LoginScreen,
  OtpVerification,
  BasicProfile,
  DocumentVerification,
  BrandSelection,
  ServiceLocation,
  PendingApproval,
} from '@screens/auth';

import {
  ChooseLanguageScreen,
  SendFeedbackScreen,
  ReportIssueScreen,
  AboutScreen,
  UpdateProfileScreen,
  AboutTractorWalla,
  JoinTeam,
  DocumentsScreen,
  PenaltiesScreen,
  RatingReviewsScreen,
  JobHistoryScreen,
  JobHistoryDetail,
  OrderHistoryScreen,
  OrderHistoryDetailScreen,
  ReportsAnalyticsScreen,
  FAQScreen,
} from '@screens/profile';

import { NotificationScreen, ServiceEngineerJobsScreen, SupplierJobsScreen, TodayJobsScreen, TodayEarningsScreen, SupplierTodayOrders, SupplierTodayEarnings } from '@screens/dashboard';
import {
  WalletDashboard,
  ViewStatement,
  WithdrawMoney,
  PayoutStatus,
  WithdrawalMethods,
  WithdrawalSuccess,
} from '@screens/wallet';

import {
  JobRequest,
  JobTracking,
  HelpCenter,
  DenialPenalty,
  PartsRequirement,
  CancelOrderConfirmation,
  InventoryStore,
  InventoryCart,
  JobCompletion,
  JobVerification,
} from '../../modules/orders/serviceEngineer/screens';

import { InventoryScreen, AddPartScreen } from '@screens/inventory';
import {
  SupplierOrderDetails,
  SupplierOrderTracking,
  SupplierOrderOTP,
} from '../../modules/orders/supplier/screens';

import TabNavigator from '@navigation/TabNavigator';

import { useAuthStore } from '@store/useAuthStore';

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator = () => {
  const { theme } = useTheme();
  const token = useAuthStore(state => state.token);

  return (

    <NavigationContainer
      ref={navigationRef}
      theme={{
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: theme.colors.white,
        },
      }}
    >
      <Stack.Navigator
        initialRouteName="Loading"
        screenOptions={{ headerShown: false }}
      >
        {/* <Stack.Navigator
        initialRouteName="Main"
        screenOptions={{ headerShown: false }}
      > */}
        {/* Auth Screens (Starting Point for UI Design) */}
        <Stack.Screen name="Loading" component={Loading} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="OtpVerification" component={OtpVerification} />

        {/* Onboarding Screens */}
        <Stack.Screen name="BasicProfile" component={BasicProfile} />
        <Stack.Screen name="DocumentVerification" component={DocumentVerification} />
        <Stack.Screen name="BrandSelection" component={BrandSelection} />
        <Stack.Screen name="ServiceLocation" component={ServiceLocation} />
        <Stack.Screen name="PendingApproval" component={PendingApproval} />

        {/* Main App Screens */}
        <Stack.Screen name="Main" component={TabNavigator} />
        <Stack.Screen name="ChooseLanguage" component={ChooseLanguageScreen} />
        <Stack.Screen name="SendFeedback" component={SendFeedbackScreen} />
        <Stack.Screen name="ReportIssue" component={ReportIssueScreen} />
        <Stack.Screen name="About" component={AboutScreen} />
        <Stack.Screen name="UpdateProfile" component={UpdateProfileScreen} />
        <Stack.Screen name="AboutTractorWalla" component={AboutTractorWalla} />
        <Stack.Screen name="JoinTeam" component={JoinTeam} />
        <Stack.Screen name="Documents" component={DocumentsScreen} />
        <Stack.Screen name="Penalties" component={PenaltiesScreen} />
        <Stack.Screen name="RatingReviews" component={RatingReviewsScreen} />
        <Stack.Screen name="JobHistory" component={JobHistoryScreen} />
        <Stack.Screen name="JobHistoryDetail" component={JobHistoryDetail} />
        <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} />
        <Stack.Screen name="OrderHistoryDetail" component={OrderHistoryDetailScreen} />
        <Stack.Screen name="ReportsAnalytics" component={ReportsAnalyticsScreen} />
        <Stack.Screen name="FAQ" component={FAQScreen} />
        <Stack.Screen name="NotificationScreen" component={NotificationScreen} />
        <Stack.Screen name="Wallet" component={WalletDashboard} />
        <Stack.Screen name="ViewStatement" component={ViewStatement} />
        <Stack.Screen name="WithdrawMoney" component={WithdrawMoney} />
        <Stack.Screen name="PayoutStatus" component={PayoutStatus} />
        <Stack.Screen name="WithdrawalMethods" component={WithdrawalMethods} />
        <Stack.Screen name="WithdrawalSuccess" component={WithdrawalSuccess} />

        {/* Job Flow */}
        <Stack.Screen name="JobRequest" component={JobRequest} />
        <Stack.Screen name="JobTracking" component={JobTracking} />
        <Stack.Screen name="HelpCenter" component={HelpCenter} />
        <Stack.Screen
          name="DenialPenalty"
          component={DenialPenalty}
          options={{ presentation: 'transparentModal', headerShown: false }}
        />
        <Stack.Screen name="PartsRequirement" component={PartsRequirement} />
        <Stack.Screen name="InventoryStore" component={InventoryStore} />
        <Stack.Screen name="InventoryCart" component={InventoryCart} />
        <Stack.Screen name="JobCompletion" component={JobCompletion} />
        <Stack.Screen name="JobVerification" component={JobVerification} />
        <Stack.Screen name="CancelOrderConfirmation" component={CancelOrderConfirmation} />
        <Stack.Screen name="Inventory" component={InventoryScreen} />
        <Stack.Screen name="AddPart" component={AddPartScreen} />

        {/* Supplier Order Flow */}
        <Stack.Screen name="SupplierOrderDetails" component={SupplierOrderDetails} />
        <Stack.Screen name="SupplierOrderTracking" component={SupplierOrderTracking} />
        <Stack.Screen name="SupplierOrderOTP" component={SupplierOrderOTP} />
        <Stack.Screen name="ServiceEngineerJobs" component={ServiceEngineerJobsScreen} />
        <Stack.Screen name="SupplierJobs" component={SupplierJobsScreen} />
        <Stack.Screen name="TodayJobs" component={TodayJobsScreen} />
        <Stack.Screen name="TodayEarnings" component={TodayEarningsScreen} />
        <Stack.Screen name="SupplierTodayOrders" component={SupplierTodayOrders} />
        <Stack.Screen name="SupplierTodayEarnings" component={SupplierTodayEarnings} />
      </Stack.Navigator>

    </NavigationContainer>
  );
};

export default RootNavigator;
