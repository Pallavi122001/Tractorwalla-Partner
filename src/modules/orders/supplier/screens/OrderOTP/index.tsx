import React, { useState } from 'react';
import { View, Text, Button, ScreenWrapper, SecondaryHeader, KeyboardWrapper, OTPInput, ScreenFooter } from '@components';
import { Modal, Alert } from 'react-native';
import { useTheme } from '@theme';
import { useTranslation } from 'react-i18next';
import { SucessIcon, WalletIcon } from '@assets/icons';
import { useVerifySupplierPartBookingOtp } from '@hooks';
import { createStyles } from './styles';

const OrderOTPScreen = ({ route, navigation }: any) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);
  const [otp, setOtp] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const partId = route.params?.orderId || route.params?.partId;

  const verifyOtpMutation = useVerifySupplierPartBookingOtp({
    onSuccess: () => {
      setShowSuccess(true);
    },
    onError: (err: any) => {
      console.error("Failed to verify OTP:", err);
      const errMsg = err?.response?.data?.message || err?.message || 'Failed to verify OTP. Please try again.';
      Alert.alert(t('common.error', 'Error'), errMsg);
    }
  });

  const handleComplete = () => {
    if (otp.length === 6 && partId) {
      verifyOtpMutation.mutate({ partId, otp });
    }
  };

  const handleViewEarnings = () => {
    setShowSuccess(false);
    navigation.reset({
      index: 0,
      routes: [{ name: 'Main', params: { screen: 'Wallet' } }],
    });
  };

  return (
    <ScreenWrapper withBottomInset={false}>
      <SecondaryHeader
        title=""
        onBack={() => navigation.goBack()}
      />

      <KeyboardWrapper contentContainerStyle={styles.innerContent}>
        <View style={styles.centerContent}>
          <View style={styles.successIconCircle}>
            <SucessIcon size={60} color={theme.colors.successDeep} />
          </View>

          <Text variant="bold" size={24} color={theme.colors.black} style={styles.thankYouText}>
            {t('main.serviceFlow.thankYou', 'Thank You!')}
          </Text>
          <Text variant="medium" size={16} color={theme.colors.successDeep} style={styles.successSubTitle}>
            {t('main.serviceFlow.paymentSuccess', 'Payment done Successfully')}
          </Text>

          <Text size={14} color={theme.colors.gray500} align="center" style={styles.otpLabel}>
            {t('orderFlow.enterOTP', 'Enter OTP shared by customer for Completion Status')}
          </Text>

          <View style={styles.otpContainer}>
            <OTPInput
              length={6}
              onComplete={setOtp}
            />
          </View>

        </View>
      </KeyboardWrapper>

      <ScreenFooter>
        <Button
          title={verifyOtpMutation.isPending ? t('common.verifying', 'Verifying...') : t('common.complete', 'Complete')}
          onPress={handleComplete}
          disabled={otp.length < 6 || verifyOtpMutation.isPending}
          loading={verifyOtpMutation.isPending}
          style={styles.completeBtn}
        />
      </ScreenFooter>

      {/* Success Popup */}
      <Modal visible={showSuccess} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIconCircle}>
              <SucessIcon size={40} color={theme.colors.successDeep} />
            </View>

            <Text variant="bold" size={18} color={theme.colors.black} align="center">
              {t('orderFlow.deliveryCompleted', 'Delivery Completed Successfully!')}
            </Text>
            <Text size={12} color={theme.colors.gray500} align="center" style={styles.modalDesc}>
              {t('orderFlow.deliveryCompletedDesc', 'The order has been successfully handed over to the mechanic. Your payment has been credited to your wallet.')}
            </Text>

            <Button
              title={t('orderFlow.viewEarnings', 'View Earnings')}
              onPress={handleViewEarnings}
              leftIcon={<WalletIcon size={18} color={theme.colors.white} />}
              style={styles.viewEarningsBtn}
              textStyle={{ fontSize: 16, fontFamily: theme.typography.fonts.poppinsMedium }}
            />
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
};



export default OrderOTPScreen;
