import React, { useState } from 'react';
import {
  View,
  Text,
  Button,
  ScreenWrapper,
  SecondaryHeader,
  Image,
  GlobalBottomSheet,
} from '@components';
import { useTheme, AppTheme } from '@theme';
import { useEngineerOpenBookingDetails } from '@hooks';
import { Modal, Alert, ActivityIndicator } from 'react-native';
import { WarningIcon, CloseIcon, AboutinfoIcon, SucessIcon } from '@assets/icons';
import FreeCancellationCard from './FreeCancellationCard';
import { useAuthStore } from '@store/useAuthStore';
import { useCancelSupplierPartBooking, useRejectAfterAcceptBooking, useSupplierWalletBalance, useEngineerWalletBalance } from '@hooks';
import { CancelorderBannerImage } from '@assets/images';
import { useTranslation } from 'react-i18next';
import { createStyles } from './styles';

const CancelOrderConfirmation = ({ navigation, route }: any) => {
    const { t } = useTranslation();
const { theme } = useTheme();
  const styles = createStyles(theme);
  const { reason, partId, partBookingReference, bookingId, bookingReference } = route.params || {};
  const { data: bookingDetails, isLoading: bookingLoading } = useEngineerOpenBookingDetails(bookingId, !!bookingId);
  const [showModal, setShowModal] = useState(false);

  const user = useAuthStore(state => state.user);
  const isSupplier = user?.role === 'supplier';

  const { data: supplierBalance } = useSupplierWalletBalance(isSupplier);
  const { data: engineerBalance } = useEngineerWalletBalance(!isSupplier);
  const bookingRef = partBookingReference || bookingReference || bookingDetails?.booking?.bookingReference || bookingDetails?.bookingReference;

  const wallet = isSupplier ? supplierBalance?.wallet : engineerBalance?.wallet;
  const count = wallet?.totalRejectedAfterAccept ?? 0;
  const penaltyAmount = wallet?.penaltyAmount ?? 500;

  const cancelMutation = useCancelSupplierPartBooking({
    onSuccess: () => {
      setShowModal(false);
      navigation.navigate('DenialPenalty', {
        penaltyAmount,
        count,
        bookingReference: bookingRef,
      });
    },
    onError: (err: any) => {
      console.error("Failed to cancel part booking:", err);
      Alert.alert("Error", "Failed to cancel booking request. Please try again.");
    }
  });

  const rejectAfterAcceptMutation = useRejectAfterAcceptBooking({
    onSuccess: () => {
      setShowModal(false);
      navigation.navigate('DenialPenalty', {
        penaltyAmount,
        count,
        bookingReference: bookingRef,
      });
    },
    onError: (err: any) => {
      console.error("Failed to reject job request:", err);
      Alert.alert("Error", "Failed to reject job request. Please try again.");
    }
  });

  const handleFinalDeny = () => {
    if (isSupplier) {
      if (partId) {
        cancelMutation.mutate({ partId, reason: reason || 'Personal Emergency' });
      } else {
        Alert.alert("Error", "Booking Request ID not found.");
      }
    } else {
      if (bookingId) {
        rejectAfterAcceptMutation.mutate({ bookingId, reason: reason || 'Personal Emergency' });
      } else {
        Alert.alert("Error", "Booking ID not found.");
      }
    }
  };

  return (
    <ScreenWrapper>
      <SecondaryHeader
        title="Help Center"
        onBack={() => navigation.goBack()}
      />

      <View style={styles.content}>
        <View style={styles.reasonHeader}>
          <Text variant="medium" size={14} color={theme.colors.primaryRed}>
            {reason || 'Personal Emergency'}
          </Text>
          <Text size={11} color={theme.colors.gray500} style={{ marginTop: 4 }}>
            Multiple time cancellation Penalties will be applied money will deduct from wallet
          </Text>
        </View>

        <View style={styles.bannerContainer}>
          <Image
            source={CancelorderBannerImage}
            style={styles.banner}
          />
        </View>

        <View style={styles.footer}>
          <Button
            title={(isSupplier ? cancelMutation.isPending : rejectAfterAcceptMutation.isPending) ? t('common.rejecting', 'Rejecting...') : "Deny order"}
            variant="outline"
            onPress={() => setShowModal(true)}
            style={styles.denyBtn}
            textStyle={{ color: theme.colors.textPrimary }}
          />
          <Button
            title="Don't Deny"
            onPress={() => navigation.goBack()}
            style={styles.keepBtn}
          />
        </View>
      </View>

      {/* Confirmation BottomSheet */}
      <GlobalBottomSheet
        visible={showModal}
        onClose={() => setShowModal(false)}
        title="Are you sure?"
      >
        <View style={{ paddingHorizontal: 20, paddingBottom: 35 }}>
          <View style={styles.modalBody}>
            <View style={styles.modalRow}>
              <Text size={12} color={theme.colors.gray500}>
                Order ID: {bookingRef}
              </Text>
            </View>
            <View style={styles.modalRow}>
              <Text size={12} color={theme.colors.gray500}>Reason : <Text size={12} variant="medium">{reason}</Text></Text>
            </View>

            <FreeCancellationCard count={count} wallet={wallet} theme={theme} />

            {bookingLoading ? (
              <ActivityIndicator
                size="small"
                color={theme.colors.primaryRed}
              />
            ) : (
              <>
                <View style={styles.warningNote}>
                  <View style={styles.offlineNote}>
                    <WarningIcon size={20} color={theme.colors.brandRed} />
                    <Text size={12} color={theme.colors.gray500} style={styles.infoText}>
                      If you cancel the service, penalty of ₹{penaltyAmount} will be deducted from your wallet.
                    </Text>
                  </View>
                </View>
              </>
            )}
            <View style={[styles.warningNote, { backgroundColor: theme.colors.white }]}>
              <View style={styles.offlineNote}>
                <AboutinfoIcon size={20} color={theme.colors.brandRed} />
                <Text size={12} color={theme.colors.gray500} style={styles.infoText}>
                  You will be taken offline for denial. Please come back online when you are ready to start new service.
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.modalFooter}>
            <Button
              title={(isSupplier ? cancelMutation.isPending : rejectAfterAcceptMutation.isPending) ? t('common.rejecting', 'Rejecting...') : "Deny order"}
              variant="outline"
              onPress={handleFinalDeny}
              loading={isSupplier ? cancelMutation.isPending : rejectAfterAcceptMutation.isPending}
              disabled={isSupplier ? cancelMutation.isPending : rejectAfterAcceptMutation.isPending}
              style={styles.modalBtn}
            />
            <Button
              title="Don't Deny"
              onPress={() => setShowModal(false)}
              disabled={isSupplier ? cancelMutation.isPending : rejectAfterAcceptMutation.isPending}
              style={styles.modalBtn}
            />
          </View>
        </View>
      </GlobalBottomSheet>
    </ScreenWrapper>
  );
};



export default CancelOrderConfirmation;
