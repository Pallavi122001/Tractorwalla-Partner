import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '@navigation/NavigationTypes';
import { useTheme } from '@theme';
import {
  View,
  Text,
  Button,
  ScreenWrapper,
  TouchableOpacity,
} from '@components';
import { PendingIcon, WarningIcon, LogoutIcon } from '@assets/icons';
import { useAuthStore } from '@store/useAuthStore';
import { useSnackbarStore } from '@store/useSnackbarStore';
import { useServiceEngineerOnboardingStatus, useSupplierOnboardingStatus } from '@hooks';
import { useQueryClient } from '@tanstack/react-query';
import { createStyles } from './styles';

const PendingApproval = () => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<any>();
  const { role } = route.params || {};

  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);
  const updateUser = useAuthStore(state => state.updateUser);
  const showSnackbar = useSnackbarStore(state => state.showSnackbar);

  const [isChecking, setIsChecking] = useState(false);

  // Queries for the respective roles
  const { refetch: refetchSE } = useServiceEngineerOnboardingStatus(role === 'service_engineer');
  const { refetch: refetchSup } = useSupplierOnboardingStatus(role === 'supplier');

  const activeStatus = user?.applicationStatus || 'pending';
  const isRejected = activeStatus === 'rejected';
  const rejectionReason = user?.rejectionReason || 'Please verify your uploaded documents and details.';

  const handleCheckStatus = async () => {
    setIsChecking(true);
    try {
      if (role === 'service_engineer') {
        const { data } = await refetchSE();
        if (data?.serviceEngineer) {
          updateUser(data.serviceEngineer);
          if (data.serviceEngineer.applicationStatus === 'approved') {
            showSnackbar({
              type: 'success',
              title: t('auth.approval.successTitle', 'Account Approved!'),
              description: t('auth.approval.successDesc', 'Your profile is approved. Welcome to TractorWalla!'),
            });
            navigation.reset({
              index: 0,
              routes: [{ name: 'Main', params: { screen: 'Home' } }],
            });
            return;
          }
        }
      } else {
        const { data } = await refetchSup();
        if (data?.supplier) {
          updateUser(data.supplier);
          if (data.supplier.applicationStatus === 'approved') {
            showSnackbar({
              type: 'success',
              title: t('auth.approval.successTitle', 'Account Approved!'),
              description: t('auth.approval.successDesc', 'Your profile is approved. Welcome to TractorWalla!'),
            });
            navigation.reset({
              index: 0,
              routes: [{ name: 'Main', params: { screen: 'Home' } }],
            });
            return;
          }
        }
      }

      showSnackbar({
        type: 'info',
        title: t('auth.approval.pendingTitle', 'Still Under Review'),
        description: t('auth.approval.pendingDesc', 'Our team is still verifying your documents. Please wait.'),
      });
    } catch (err: any) {
      showSnackbar({
        type: 'error',
        title: t('common.error', 'Error'),
        description: err?.message || t('auth.approval.checkFailed', 'Failed to check verification status'),
      });
    } finally {
      setIsChecking(false);
    }
  };

  const handleLogout = () => {
    queryClient.clear();
    logout();
    navigation.replace('Login');
  };

  const handleUpdateDocuments = () => {
    navigation.navigate('DocumentVerification', { role });
  };

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <LogoutIcon size={20} color={theme.colors.gray600} />
            <Text style={styles.logoutText} color={theme.colors.gray600} size={13} variant="semiBold">
              {t('common.logout', 'Logout')}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.illustrationContainer}>
            {isRejected ? (
              <View style={[styles.iconCircle, { backgroundColor: theme.colors.brandRed + '15' }]}>
                <WarningIcon size={80} color={theme.colors.brandRed} />
              </View>
            ) : (
              <View style={[styles.iconCircle, { backgroundColor: theme.colors.AzureBlue + '15' }]}>
                <PendingIcon size={80} color={theme.colors.AzureBlue} />
              </View>
            )}
          </View>

          <Text variant="bold" size={24} style={styles.title} align="center">
            {isRejected
              ? t('auth.approval.rejectedTitle', 'Verification Rejected')
              : t('auth.approval.reviewTitle', 'Profile Under Review')}
          </Text>

          <Text size={14} color={theme.colors.gray600} style={styles.description} align="center">
            {isRejected
              ? t('auth.approval.rejectedDesc', 'Your profile details or documents were rejected. Please review the reason below and update your profile.')
              : t('auth.approval.reviewDesc', 'Thank you for submitting your details. Our administrative team is currently reviewing your profile and uploaded documents. This process usually takes 24 to 48 hours.')}
          </Text>

          {isRejected && (
            <View style={styles.reasonCard}>
              <Text variant="bold" size={12} color={theme.colors.brandRed} style={styles.reasonLabel}>
                {t('auth.approval.reasonLabel', 'REJECTION REASON:')}
              </Text>
              <Text size={13} color={theme.colors.gray800} style={styles.reasonText}>
                {rejectionReason}
              </Text>
            </View>
          )}

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text size={12} color={theme.colors.gray500}>{t('auth.approval.infoName', 'Name')}</Text>
              <Text size={13} variant="semiBold" color={theme.colors.gray800}>{user?.name || '-'}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text size={12} color={theme.colors.gray500}>{t('auth.approval.infoRole', 'Role')}</Text>
              <Text size={13} variant="semiBold" color={theme.colors.gray800} style={{ textTransform: 'capitalize' }}>
                {role === 'supplier' ? t('auth.role.supplier', 'Supplier') : t('auth.role.mechanic', 'Service Engineer')}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text size={12} color={theme.colors.gray500}>{t('auth.approval.infoPhone', 'Mobile Number')}</Text>
              <Text size={13} variant="semiBold" color={theme.colors.gray800}>+{user?.phone || '-'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.footer}>
          {isRejected ? (
            <Button
              title={t('auth.approval.updateDocuments', 'UPDATE DOCUMENTS')}
              onPress={handleUpdateDocuments}
              style={styles.primaryButton}
            />
          ) : (
            <Button
              title={isChecking ? t('common.checking', 'Checking...') : t('auth.approval.checkStatus', 'CHECK STATUS')}
              onPress={handleCheckStatus}
              loading={isChecking}
              disabled={isChecking}
              style={styles.primaryButton}
            />
          )}
        </View>
      </View>
    </ScreenWrapper>
  );
};

export default PendingApproval;
