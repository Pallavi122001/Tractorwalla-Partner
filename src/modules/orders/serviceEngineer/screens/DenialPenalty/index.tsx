import React from 'react';
import {
  View,
  Text,
  Button,
  ScreenWrapper,
  GlobalBottomSheet,
} from '@components';
import { useTheme, AppTheme } from '@theme';
import { StyleSheet } from 'react-native';
import { CancelOrderLogoIcon } from '@assets/icons';
import { useAuthStore } from '@store/useAuthStore';
import { useSupplierWalletBalance, useEngineerWalletBalance } from '@hooks';
import { createStyles } from './styles';

const DenialPenaltyScreen = ({ navigation, route }: any) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [visible, setVisible] = React.useState(true);

  const user = useAuthStore(state => state.user);
  const role = user?.role || 'service_engineer';
  const isSupplier = role.toLowerCase() === 'supplier';
  const { bookingReference } = route.params || {};

  const { data: supplierBalance } = useSupplierWalletBalance(isSupplier);
  const { data: engineerBalance } = useEngineerWalletBalance(!isSupplier);

  const wallet = isSupplier ? supplierBalance?.wallet : engineerBalance?.wallet;
  const count = wallet?.totalRejectedAfterAccept ?? route.params?.count ?? 0;
  const amount = wallet?.penaltyAmount ?? route.params?.penaltyAmount ?? 500;

  React.useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e: any) => {
      const targetRoute = e.data.action.payload?.name;
      if (targetRoute === 'Main' || targetRoute === 'TodayEarnings' || targetRoute === 'Wallet') {
        return;
      }
      e.preventDefault();
      navigation.navigate('Main');
    });
    return unsubscribe;
  }, [navigation]);

  const handleGoHome = () => {
    setVisible(false);
    setTimeout(() => {
      navigation.navigate('Main', { bookingReference });
    }, 300);
  };

  const handleViewEarnings = () => {
    setVisible(false);
    setTimeout(() => {
      if (isSupplier) {
        navigation.navigate('Wallet', { bookingReference });
      } else {
        navigation.navigate('TodayEarnings', { bookingReference });
      }
    }, 300);
  };

  return (
    <ScreenWrapper
      backgroundColor="transparent"
      style={styles.container}
    >
      <GlobalBottomSheet
        visible={visible}
        onClose={handleGoHome}
      >
        <View style={{ paddingHorizontal: 20, paddingBottom: 35, alignItems: 'center' }}>
          <View style={styles.warningBox}>
            <View style={styles.iconContainer}>
              <CancelOrderLogoIcon size={120} />
            </View>

            <Text variant="bold" size={20} color={theme.colors.primaryRed || '#DC2626'} align="center" style={styles.title}>
              You Have Cancel the Service
            </Text>

            <View style={styles.detailsBox}>
              <Text size={12} color={theme.colors.gray500}>Order ID: {bookingReference || 'ID1234'}</Text>
              <Text size={14} variant="semiBold" color={theme.colors.gray800} align="center">
                {isSupplier ? 'Rejected Orders/Jobs' : 'Rejected Jobs'}: {count}
              </Text>
              <Text size={14} variant="semiBold" color={theme.colors.primaryRed} align="center" style={{ marginTop: 4 }}>
                Pending Penalties: ₹{amount}
              </Text>
            </View>

            <Text size={12} color={theme.colors.gray500} align="center" style={styles.subtitle}>
              {isSupplier
                ? 'Please note that repeated order or job rejections may negatively impact your supplier profile and performance rating. Any applicable penalties will be deducted from your wallet balance or adjusted against your future earnings and settlements.'
                : 'Please note that repeated job rejections may negatively impact your profile and service rating. Any applicable penalties will be deducted from your wallet balance or adjusted against your future service earnings and settlements.'}
            </Text>
          </View>

          <View style={styles.buttonRow}>
            <Button
              title="+ Back to Home"
              variant="outline"
              onPress={handleGoHome}
              style={styles.backHomeBtn}
              textStyle={{ color: theme.colors.textPrimary }}
            />
            <Button
              title="View Earnings"
              onPress={handleViewEarnings}
              style={styles.viewEarningsBtn}
            />
          </View>
        </View>
      </GlobalBottomSheet>
    </ScreenWrapper>
  );
};



export default DenialPenaltyScreen;
