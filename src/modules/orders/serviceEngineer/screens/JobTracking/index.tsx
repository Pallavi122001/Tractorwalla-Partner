import React, { useState, useEffect, useMemo } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import {
  View,
  Text,
  Button,
  ScreenWrapper,
  SecondaryHeader,
  Image,
  TouchableOpacity,
  GlobalBottomSheet,
  OTPInput,
  Shimmer,
} from '@components';
import { useTheme } from '@theme';
import { PhoneIcon, LocationIcon, CallIcon, DistanceArrowIcon, CheckIcon, ServiceIconIcon, CloseIcon, } from '@assets/icons';
import { Platform, Keyboard, Linking, Alert } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useEngineerOpenBookingDetails, useStartTrip, useMarkReached, useEngineerBookingParts } from '@hooks';
import { useAuthStore } from '@store/useAuthStore';
import { DummyUserImage } from '@assets/images';
import { getAbsoluteUrl } from '@utils/urlHelper';
import { useTranslation } from 'react-i18next';
import { createStyles } from './styles';

const JobTrackingScreen = ({ navigation, route }: any) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [status, setStatus] = useState<'PENDING' | 'ON_THE_WAY' | 'REACHED'>('PENDING');
  const [showOtp, setShowOtp] = useState(false);
  const [otp, setOtp] = useState('');
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const bookingId = route.params?.bookingId;
  const { data: bookingDetail, isLoading } = useEngineerOpenBookingDetails(bookingId, !!bookingId);
  const data = bookingDetail?.booking;

  const { data: partsDetail } = useEngineerBookingParts(bookingId, !!bookingId);
  const partsAdded = useMemo(() => {
    if (!partsDetail) return false;
    const items = partsDetail?.partRequest?.items || partsDetail?.parts || partsDetail?.result || (Array.isArray(partsDetail) ? partsDetail : []);
    return items.length > 0;
  }, [partsDetail]);

  // Sync state from API data on first load
  useEffect(() => {
    if (data && !isInitialized) {
      if (data.status === 'reached_verified') {
        setStatus('REACHED');
        setIsOtpVerified(true);
      } else if (data.trackingPhase === 'reached' || data.status === 'reached' || data.reachedAt) {
        setStatus('REACHED');
        setIsOtpVerified(true);
      } else if (data.trackingPhase === 'on_the_way' || data.status === 'on_the_way') {
        setStatus('ON_THE_WAY');
      } else {
        setStatus('PENDING');
      }
      setIsInitialized(true);
    }
  }, [data, isInitialized]);

  const startTripMutation = useStartTrip({
    onSuccess: () => {
      setStatus('ON_THE_WAY');
      const currentActive = useAuthStore.getState().activeBooking;
      if (currentActive) {
        useAuthStore.getState().setActiveBooking({ ...currentActive, status: 'on_the_way' });
      }
    },
    onError: (err) => {
      console.error("Failed to start trip:", err);
      // Fallback
      setStatus('ON_THE_WAY');
      const currentActive = useAuthStore.getState().activeBooking;
      if (currentActive) {
        useAuthStore.getState().setActiveBooking({ ...currentActive, status: 'on_the_way' });
      }
    }
  });

  const markReachedMutation = useMarkReached({
    onSuccess: () => {
      setStatus('REACHED');
      setShowOtp(false);
      setIsOtpVerified(true);
      const currentActive = useAuthStore.getState().activeBooking;
      if (currentActive) {
        useAuthStore.getState().setActiveBooking({ ...currentActive, status: 'reached_verified' });
      }

      // Automatic navigation
      const vBrandId = data?.vehicleBrandId || data?.brandId;
      const vModelId = data?.vehicleModelId || data?.brandModelId;

      if (partsAdded) {
        navigation.navigate('JobCompletion', { bookingId, vehicleBrandId: vBrandId, vehicleModelId: vModelId });
      } else {
        navigation.navigate('PartsRequirement', { bookingId, vehicleBrandId: vBrandId, vehicleModelId: vModelId });
      }
    },
    onError: (err) => {
      console.error("Failed to mark reached:", err);
    }
  });

  const job = useMemo(() => {
    if (!data) {
      return {
        customerName: '',
        distance: '',
        address: '',
        timeAway: '',
        customerPhone: '',
        initialRegion: null
      };
    }

    const lat = data.serviceLatitude || data.mapPreview?.destination?.latitude || data.mapPreview?.engineer?.latitude || data.location?.latitude || data.location?.coordinates?.[1] || null;
    const lng = data.serviceLongitude || data.mapPreview?.destination?.longitude || data.mapPreview?.engineer?.longitude || data.location?.longitude || data.location?.coordinates?.[0] || null;

    return {
      customerName: data.customer?.name || data.customerName || '',
      profilePhotoUrl: data.customer?.profilePhotoUrl || data.customerProfilePhoto || null,
      distance: data.distanceText || data.distance || '',
      address: data.serviceLocationSummary || data.address || data.customerAddress || '',
      timeAway: data.etaText || data.timeAway || '',
      customerPhone: data.customer?.phone || data.customerPhone || '',
      initialRegion: lat && lng ? {
        latitude: lat,
        longitude: lng,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      } : null
    };
  }, [data]);

  const handleNext = () => {
    if (status === 'PENDING') {
      if (bookingId) {
        startTripMutation.mutate(bookingId);
      } else {
        setStatus('ON_THE_WAY');
      }

      // Open Google Maps for navigation
      const lat = job.initialRegion?.latitude;
      const lng = job.initialRegion?.longitude;
      if (!lat || !lng) {
        Alert.alert('Error', 'Customer location not available for navigation');
        return;
      }
      const url = Platform.OS === 'ios'
        ? `maps://app?daddr=${lat},${lng}`
        : `google.navigation:q=${lat},${lng}`;

      Linking.canOpenURL(url).then(supported => {
        if (supported) {
          Linking.openURL(url);
        } else {
          Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`);
        }
      });
    } else if (status === 'ON_THE_WAY') {
      // Pehle OTP bottom sheet kholo, phir Verify OTP press karne par API call hogi
      setShowOtp(true);
    } else {
      if (!isOtpVerified) {
        setShowOtp(true);
      } else if (partsAdded) {
        navigation.navigate('JobCompletion', { bookingId });
      } else {
        navigation.navigate('InventoryStore', {
          bookingId,
          vehicleBrandId: data?.vehicleBrandId || data?.brandId,
          vehicleModelId: data?.vehicleModelId || data?.brandModelId,
        });
      }
    }
  };

  const handleReject = () => {
    navigation.navigate('HelpCenter', { bookingId });
  };

  const handleCallCustomer = () => {
    const phone = job.customerPhone;
    if (phone) {
      let formattedPhone = phone;
      if (phone.startsWith('91') && phone.length === 12) {
        formattedPhone = '+' + phone;
      } else if (!phone.startsWith('+')) {
        formattedPhone = '+91' + phone;
      }
      Linking.openURL(`tel:${formattedPhone}`).catch(err => {
        console.error("Failed to open dialer:", err);
        Alert.alert('Error', 'Could not open phone dialer.');
      });
    } else {
      Alert.alert('Error', 'Phone number not available.');
    }
  };

  const getTitle = () => {
    if (status === 'PENDING') return 'Job Request';
    if (status === 'ON_THE_WAY') return 'On the Way';
    return 'Reached';
  };

  if (isLoading || !data) {
    return (
      <ScreenWrapper withBottomInset={false}>
        <SecondaryHeader
          title={getTitle()}
          onBack={() => navigation.goBack()}
        />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 }}>
          <ActivityIndicator size="large" color={theme.colors.DeepGreen} />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper withBottomInset={false}>
      <SecondaryHeader
        title={getTitle()}
        onBack={() => navigation.goBack()}
        rightIcon={status === 'PENDING' ? (
          <TouchableOpacity
            style={styles.headerRejectBtn}
            onPress={handleReject}
          >
            <Text size={12} color={theme.colors.errorRed} variant="medium">Cancel</Text>
            <CloseIcon size={14} color={theme.colors.errorRed} style={{ marginLeft: 4 }} />
          </TouchableOpacity>
        ) : status === 'REACHED' ? (
          <TouchableOpacity style={styles.headerCallIcon} onPress={handleCallCustomer}>
            <CallIcon size={20} color={theme.colors.white} />
          </TouchableOpacity>
        ) : undefined}
      />

      <View style={styles.container}>
        {job.initialRegion ? (
          <MapView
            key={`${job.initialRegion!.latitude}-${job.initialRegion!.longitude}`}
            provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
            style={StyleSheet.absoluteFill}
            initialRegion={job.initialRegion}
          >
            <Marker coordinate={{ latitude: job.initialRegion!.latitude, longitude: job.initialRegion!.longitude }} />
          </MapView>
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.gray100, justifyContent: 'center', alignItems: 'center' }]}>
            <LocationIcon size={40} color={theme.colors.gray400} />
            <Text size={14} color={theme.colors.gray500} style={{ marginTop: 12 }}>Tracking map not available</Text>
          </View>
        )}


        {/* Bottom Floating Card */}
        <View style={styles.floatingCard}>
          {isLoading ? (
            <View style={{ gap: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Shimmer width={44} height={44} borderRadius={22} />
                <View style={{ flex: 1, gap: 6 }}>
                  <Shimmer width="65%" height={16} />
                  <Shimmer width="45%" height={12} />
                </View>
              </View>
              <Shimmer width="100%" height={36} borderRadius={12} style={{ marginTop: 8 }} />
              <Shimmer width="100%" height={44} borderRadius={12} />
            </View>
          ) : (
            <>
              {status !== 'PENDING' && (
                <View style={styles.statusBadgeRow}>
                  <View style={styles.statusBadge}>
                    <View style={styles.statusDot} />
                    <Text size={11} color={theme.colors.DeepGreen} variant="medium">
                      Status: {status === 'ON_THE_WAY' ? 'On the Way' : 'Reached'}
                    </Text>
                  </View>
                </View>
              )}

              <View style={styles.customerDetailRow}>
                {job.profilePhotoUrl ? (
                  <Image source={{ uri: getAbsoluteUrl(job.profilePhotoUrl) }} style={styles.avatar} />
                ) : (
                  <Image source={DummyUserImage} style={styles.avatar} />
                )}
                <View style={styles.customerMainInfo}>
                  <View style={styles.customerNameRow}>
                    <Text variant="semiBold" size={14}>{job.customerName}</Text>
                    <View style={styles.distanceTimeRow}>
                      <Text size={11} color={theme.colors.gray500}>{job.distance} • {job.timeAway}</Text>
                    </View>
                  </View>
                  <View style={styles.locationRow}>
                    <LocationIcon size={12} color={theme.colors.primaryRed} />
                    <Text size={11} color={theme.colors.gray500} style={styles.addressText} numberOfLines={1}>
                      {job.address}
                    </Text>
                  </View>
                </View>
                {status !== 'PENDING' && (
                  <View style={styles.actionIconsRow}>
                    <TouchableOpacity style={styles.smallCallBtn} onPress={handleCallCustomer}>
                      <PhoneIcon size={18} color={theme.colors.DeepGreen} />
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              <TouchableOpacity style={styles.outlineCallBtn} onPress={handleCallCustomer}>
                <PhoneIcon size={18} color={theme.colors.DeepGreen} />
                <Text size={14} color={theme.colors.DeepGreen} variant="medium" style={{ marginLeft: 8 }}>Call</Text>
              </TouchableOpacity>

              <Button
                title={
                  startTripMutation.isPending ? t('common.navigating', 'Starting Navigation...') :
                    markReachedMutation.isPending ? t('common.updating', 'Updating...') :
                      status === 'PENDING' ? 'Start Navigation' :
                        status === 'ON_THE_WAY' ? 'Mark as Reached' :
                          !isOtpVerified ? 'Verify & Continue' :
                            partsAdded ? 'Job Completion' : 'Add Parts'
                }
                onPress={handleNext}
                loading={status === 'PENDING' ? startTripMutation.isPending : status === 'ON_THE_WAY' ? markReachedMutation.isPending : false}
                style={styles.actionBtn}
                textStyle={{ fontSize: 15 }}
                leftIcon={
                  status === 'PENDING' ? <DistanceArrowIcon size={16} color={theme.colors.white} style={{ transform: [{ rotate: '45deg' }] }} /> :
                    status === 'ON_THE_WAY' || (status === 'REACHED' && !isOtpVerified) ? <CheckIcon size={16} color={theme.colors.white} /> :
                      <ServiceIconIcon size={15} color={theme.colors.white} />
                }
              />

              <Text align="center" size={10} color={theme.colors.gray400} style={styles.noteText}>
                🔒 Tracking auto-stops after job completion
              </Text>
            </>
          )}
        </View>
      </View>

      {/* Verify Reached OTP Modal */}
      <GlobalBottomSheet
        visible={showOtp}
        onClose={() => {
          Keyboard.dismiss();
          setShowOtp(false);
        }}
        title="Verify Reached"
      >
        <View style={styles.otpContainer}>
          <Text size={14} color={theme.colors.gray500} align="center" style={styles.otpSubtitle}>
            Enter OTP shared by customer
          </Text>
          <OTPInput
            length={6}
            onComplete={(code) => setOtp(code)}
          />
          {/* <Text size={12} align="center" color={theme.colors.gray500} style={styles.resendText}>
            OTP sent to Customer's phone
          </Text> */}
          {/* <TouchableOpacity>
            <Text size={12} variant="medium" color={theme.colors.AzureBlue} align="center">
              Resend code in 00:58
            </Text>
          </TouchableOpacity> */}
          <Button
            title={markReachedMutation.isPending ? t('common.verifying', 'Verifying...') : "Verify OTP"}
            loading={markReachedMutation.isPending}
            onPress={() => {
              Keyboard.dismiss();
              if (bookingId) {
                markReachedMutation.mutate({ bookingId, otpArrival: otp });
              } else {
                // Fallback (no bookingId)
                setIsOtpVerified(true);
                setShowOtp(false);
                const currentActive = useAuthStore.getState().activeBooking;
                if (currentActive) {
                  useAuthStore.getState().setActiveBooking({ ...currentActive, status: 'reached_verified' });
                }
                const vBrandId = data?.vehicleBrandId || data?.brandId;
                const vModelId = data?.vehicleModelId || data?.brandModelId;
                if (partsAdded) {
                  navigation.navigate('JobCompletion', { bookingId, vehicleBrandId: vBrandId, vehicleModelId: vModelId });
                } else {
                  navigation.navigate('PartsRequirement', { bookingId, vehicleBrandId: vBrandId, vehicleModelId: vModelId });
                }
              }
            }}
            style={styles.verifyBtn}
          />
        </View>
      </GlobalBottomSheet>
    </ScreenWrapper>
  );
};



export default JobTrackingScreen;
