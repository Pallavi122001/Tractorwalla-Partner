import React, { useState } from 'react';
import { Modal } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme, AppTheme } from '@theme';
import { GlobalBottomSheet, Button, View, Text, TouchableOpacity } from '@components';
import { SucessIcon } from '@assets/icons';
import { createStyles } from './styles';

interface PaymentModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  amount?: number | string;
}

const PaymentModal: React.FC<PaymentModalProps> = ({
  visible,
  onClose,
  onConfirm,
}) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [showSuccess, setShowSuccess] = useState(false);

  const handleConfirm = () => {
    // Simulate payment processing
    setTimeout(() => {
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onConfirm();
      }, 2000);
    }, 1000);
  };

  const styles = createStyles(theme);

  return (
    <>
      <GlobalBottomSheet
        visible={visible && !showSuccess}
        onClose={onClose}
        title={t('main.serviceFlow.paymentOptions')}
      >
        <View style={styles.modalContent}>
          <Text color={theme.colors.gray500} size={15} style={styles.payLabel}>
            {t('main.serviceFlow.payRazorpay')}
          </Text>

          <TouchableOpacity style={styles.paymentMethodItem} activeOpacity={0.8}>
            <View style={styles.paymentMethodInfo}>
              <View style={styles.razorpayIconPlaceholder}>
                <Text color={theme.colors.white} variant="medium" size={15}>R</Text>
              </View>
              <Text size={15} color={theme.colors.black} style={styles.paymentMethodName}>Razorpay</Text>
            </View>
            <View style={[styles.radioOuterActive, { borderColor: theme.colors.DeepGreen }]}>
              <View style={[styles.radioInnerActive, { backgroundColor: theme.colors.DeepGreen }]} />
            </View>
          </TouchableOpacity>

          <View style={styles.modalActionRow}>
            <Button
              title={t('common.cancel')}
              onPress={onClose}
              backgroundColor={theme.colors.gray}
              style={{ flex: 1 }}
              textStyle={{ color: theme.colors.textSecondary }}
            />
            <Button
              title={t('main.serviceFlow.proceed')}
              onPress={handleConfirm}
              backgroundColor={theme.colors.DeepGreen}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </GlobalBottomSheet>

      <Modal visible={showSuccess} transparent animationType="fade">
        <View style={styles.successOverlay}>
          <View style={styles.successContent}>
            <View style={[styles.successIconCircle, { backgroundColor: theme.colors.DeepGreen + '20' }]}>
              <SucessIcon size={50} color={theme.colors.DeepGreen} />
            </View>
            <Text variant="medium" size={22} color={theme.colors.black} style={styles.successTitle}>
              {t('main.serviceFlow.thankYou')}
            </Text>
            <Text variant="medium" size={16} color={theme.colors.DeepGreen} align="center" style={styles.successSubTitle}>
              {t('main.serviceFlow.paymentSuccess')}
            </Text>
          </View>
        </View>
      </Modal>
    </>
  );
};



export default PaymentModal;