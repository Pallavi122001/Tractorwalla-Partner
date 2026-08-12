import React from 'react';
import { View, Text, Button, ScreenWrapper, SecondaryHeader, KeyboardWrapper, ScreenFooter, Image, JobLocationCard, CustomerDescriptionCard, ServiceCard, TouchableOpacity, Shimmer, ConfirmationModal } from '@components';
import { useTheme } from '@theme';
import { useTranslation } from 'react-i18next';
import { createStyles } from './styles';
import { DistanceArrowIcon, LocationIcon } from '@assets/icons';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Platform, Alert, Linking, BackHandler } from 'react-native';

import { useEngineerOpenBookingDetails, useClaimBooking, useAcceptBooking, useRejectBooking } from '@hooks';
import { useAuthStore } from '@store/useAuthStore';
import { DummyUserImage } from '@assets/images';
import { getAbsoluteUrl } from '@utils/urlHelper';

const JobRequestScreen = ({ navigation, route }: any) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);

  const bookingId = route.params?.bookingId;
  const { data: bookingDetail, isLoading, refetch } = useEngineerOpenBookingDetails(bookingId, !!bookingId);
  const data = bookingDetail?.booking;

  const [showAcceptModal, setShowAcceptModal] = React.useState(false);
  const [showRejectModal, setShowRejectModal] = React.useState(false);

  const claimMutation = useClaimBooking({
    onSuccess: (res, bid) => {
      refetch();
    },
    onError: (err) => {
      console.error("Failed to claim booking:", err);
      Alert.alert(t('common.error', 'Error'), t('main.home.acceptFailed', 'Failed to claim booking. Please try again.'));
    }
  });

  const acceptMutation = useAcceptBooking({
    onSuccess: (res, bid) => {
      const baseObj = res?.booking || {
        id: bid,
        status: 'assigned',
        serviceTitle: data?.serviceTitle || data?.service?.title || '',
        customerName: data?.customer?.name || data?.customerName || '',
        earnings: data?.pricing?.grandTotal || data?.earnings || '',
      };
      const activeObj = {
        ...baseObj,
        vehicleBrandId: baseObj?.vehicleBrandId || data?.vehicleBrandId || data?.brandId,
        vehicleModelId: baseObj?.vehicleModelId || data?.vehicleModelId || data?.brandModelId,
      };
      useAuthStore.getState().setActiveBooking(activeObj);
      navigation.goBack();
    },
    onError: (err) => {
      console.error("Failed to accept booking:", err);
      Alert.alert(t('common.error', 'Error'), t('main.home.acceptFailed', 'Failed to accept booking. Please try again.'));
    }
  });

  const rejectMutation = useRejectBooking({
    onSuccess: () => {
      Alert.alert(
        t('common.success', 'Success'),
        t('main.home.bookingRejected', 'Booking request rejected successfully.'),
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack()
          }
        ]
      );
    },
    onError: (err) => {
      console.error("Failed to reject booking:", err);
      Alert.alert(t('common.error', 'Error'), t('main.home.rejectFailed', 'Failed to reject booking. Please try again.'));
    }
  });

  const isClaimed = data?.status === 'mechanic_reviewing';

  React.useEffect(() => {
    const handleBackPress = () => {
      if (isClaimed) {
        Alert.alert(
          'Action Required',
          'You have claimed this job. Please accept or reject it to proceed.'
        );
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
    return () => backHandler.remove();
  }, [isClaimed]);

  const handleBack = () => {
    if (isClaimed) {
      Alert.alert(
        'Action Required',
        'You have claimed this job. Please accept or reject it to proceed.'
      );
    } else {
      navigation.goBack();
    }
  };

  const handleRejectPress = () => {
    if (!bookingId) {
      navigation.goBack();
      return;
    }
    setShowRejectModal(true);
  };

  const handleConfirmReject = () => {
    setShowRejectModal(false);
    if (bookingId) {
      rejectMutation.mutate(bookingId);
    } else {
      navigation.goBack();
    }
  };

  const handleAcceptPress = () => {
    if (!bookingId) {
      navigation.navigate('JobTracking');
      return;
    }
    setShowAcceptModal(true);
  };

  const handleConfirmAccept = () => {
    setShowAcceptModal(false);
    if (data?.status === 'request_sent') {
      claimMutation.mutate(bookingId);
    } else {
      acceptMutation.mutate(bookingId);
    }
  };

  const handleOpenMap = () => {
    if (job.openInMapsUrl) {
      Linking.openURL(job.openInMapsUrl).catch(err => {
        console.error("Failed to open map URL:", err);
        Alert.alert(t('common.error', 'Error'), 'Could not open maps application.');
      });
    }
  };

  const job = React.useMemo(() => {
    if (!data) {
      return {
        customerName: '',
        distance: '',
        address: '',
        issue: '',
        earnings: '',
        customerPhone: '',
        initialRegion: null,
        service: {
          title: '',
          bullets: [],
          tractorModel: '',
          price: undefined,
          rating: undefined,
          image: undefined,
        }
      };
    }

    const tractorName = data.vehicle?.label ||
      (data.vehicle?.brand?.name ? `${data.vehicle.brand.name} ${data.vehicle.model?.name || ''}` : null) ||
      data.tractor || '';

    const lat = data.serviceLatitude || data.mapPreview?.destination?.latitude || data.mapPreview?.engineer?.latitude || data.location?.latitude || data.location?.coordinates?.[1] || null;
    const lng = data.serviceLongitude || data.mapPreview?.destination?.longitude || data.mapPreview?.engineer?.longitude || data.location?.longitude || data.location?.coordinates?.[0] || null;

    return {
      customerName: data.customer?.name || data.customerName || '',
      profilePhotoUrl: data.customer?.profilePhotoUrl || data.customerProfilePhoto || null,
      distance: data.distanceText || data.distance || '',
      address: data.serviceLocationSummary || data.address || data.customerAddress || '',
      issue: data.issueDescription || data.customerDescription || data.description || data.issue || '',
      earnings: data.earningsText || (data.earnings ? `₹${data.earnings}` : null) || (data.price ? `₹${data.price}` : ''),
      openInMapsUrl: data.jobLocation?.openInMapsUrl || data.openInMapsUrl || `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
      customerPhone: data.customer?.phone || data.customerPhone || '',
      initialRegion: lat && lng ? {
        latitude: lat,
        longitude: lng,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      } : null,
      service: {
        title: data.serviceTitle || data.categoryName || data.type || data.serviceType || '',
        includes: data.includes || data.service?.includes || [],
        bullets: data.includes || data.service?.includes || data.serviceBullets || data.bullets || [],
        description: data.issueDescription || data.description || data.service?.description || undefined,
        tractorModel: tractorName,
        brandLogoUrl: data.vehicle?.brandLogoUrl || data.brandLogoUrl || undefined,
        price: data.service?.price || data.pricing?.grandTotal || data.price || undefined,
        mrp: data.service?.mrp || data.servicePackage?.mrp || data.mrp || data.service?.strikePrice || data.strikePrice || undefined,
        strikePrice: data.service?.mrp || data.servicePackage?.mrp || data.mrp || data.service?.strikePrice || data.strikePrice || undefined,
        rating: undefined, // Hide rating completely as requested
        image: data.serviceImageUrl || data.service?.imageUrl || data.imageUrl || undefined,
      }
    };
  }, [data]);

  if (isLoading || !data) {
    return (
      <ScreenWrapper withBottomInset={false}>
        <SecondaryHeader
          title="Job Request"
          onBack={handleBack}
        />
        <View style={[styles.innerContent, { padding: 16, gap: 16 }]}>
          <View style={[styles.mainOverviewCard, { padding: 16, gap: 12 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Shimmer width={100} height={20} borderRadius={12} />
              <Shimmer width={60} height={16} borderRadius={8} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 }}>
              <Shimmer width={44} height={44} borderRadius={22} />
              <Shimmer width="50%" height={20} />
            </View>
            <Shimmer width="100%" height={160} borderRadius={12} style={{ marginTop: 12 }} />
          </View>
          <Shimmer width="100%" height={80} borderRadius={12} />
          <Shimmer width="100%" height={100} borderRadius={12} />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper withBottomInset={false}>
      <SecondaryHeader
        title="Job Request"
        onBack={handleBack}
      />

      <KeyboardWrapper contentContainerStyle={styles.innerContent}>
        {/* Main Job Overview Card */}
        <View style={styles.mainOverviewCard}>
          <View
            style={{
              backgroundColor: theme.colors.blueLight,
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 20,
              alignSelf: 'flex-start',
              marginBottom: 12,
            }}
          >
            <Text size={10} color={theme.colors.darkBlue} variant="medium">
              {job.service.title}
            </Text>
          </View>

          <View style={styles.customerRow}>
            {job.profilePhotoUrl ? (
              <Image source={{ uri: getAbsoluteUrl(job.profilePhotoUrl) }} style={styles.avatar} />
            ) : (
              <Image source={DummyUserImage} style={styles.avatar} />
            )}
            <View style={styles.customerInfo}>
              <Text variant="semiBold" size={16} numberOfLines={1}>{job.customerName}</Text>
            </View>
            <View style={styles.distanceBadge}>
              <DistanceArrowIcon size={12} color={theme.colors.gray500} />
              <Text size={11} color={theme.colors.gray500} style={{ marginLeft: 4 }}>{job.distance}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.mapPreviewContainer}
            onPress={handleOpenMap}
            activeOpacity={0.9}
          >
            {job.initialRegion ? (
              <>
                <MapView
                  provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                  style={styles.mapImage}
                  initialRegion={job.initialRegion}
                  scrollEnabled={false}
                  zoomEnabled={false}
                >
                  <Marker coordinate={{ latitude: job.initialRegion!.latitude, longitude: job.initialRegion!.longitude }} />
                </MapView>
                <TouchableOpacity style={styles.viewMapLink} onPress={handleOpenMap}>
                  <Text size={11} color={theme.colors.DeepGreen}>View Map →</Text>
                </TouchableOpacity>
              </>
            ) : (
              <View style={[styles.mapImage, { backgroundColor: theme.colors.gray100, justifyContent: 'center', alignItems: 'center' }]}>
                <LocationIcon size={32} color={theme.colors.gray400} />
                <Text size={13} color={theme.colors.gray500} style={{ marginTop: 8 }}>Map location not available</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <JobLocationCard
          address={job.address}
          distance={job.distance}
          onOpenMaps={handleOpenMap}
        />

        <View style={styles.sectionHeader}>
          <Text variant="medium" size={14}>Book Service</Text>
        </View>

        <ServiceCard
          item={job.service}
          onPress={() => { }}
          showButton={false}
          containerStyle={{ marginBottom: 16 }}
        />

        {!!job.issue && (
          <CustomerDescriptionCard
            description={job.issue}
          />
        )}

        <View style={styles.earningsCard}>
          <Text size={12} color={theme.colors.DeepGreen} variant="medium">Expected Earnings</Text>
          <Text variant="bold" size={18} color={theme.colors.DeepGreen}>{job.earnings}</Text>
        </View>
      </KeyboardWrapper>

      {(data?.status === 'request_sent' || data?.status === 'mechanic_reviewing') && (
        <ScreenFooter>
          <View style={styles.footerButtons}>
            <Button
              title={
                claimMutation.isPending
                  ? t('common.claiming', 'Claiming...')
                  : acceptMutation.isPending
                  ? t('common.accepting', 'Accepting...')
                  : data?.status === 'request_sent'
                  ? t('main.home.claimJob', 'Claim Job')
                  : t('main.home.acceptJob', 'Accept Job')
              }
              onPress={handleAcceptPress}
              loading={claimMutation.isPending || acceptMutation.isPending}
              style={styles.acceptBtn}
            />
            <Button
              title={rejectMutation.isPending ? t('common.rejecting', 'Rejecting...') : t('common.reject', 'Reject')}
              variant="outline"
              onPress={handleRejectPress}
              loading={rejectMutation.isPending}
              style={styles.rejectBtn}
              textStyle={{ color: theme.colors.gray500 }}
            />
          </View>
        </ScreenFooter>
      )}

      <ConfirmationModal
        visible={showAcceptModal}
        onClose={() => setShowAcceptModal(false)}
        onConfirm={handleConfirmAccept}
        type="accept"
        title={
          data?.status === 'request_sent'
            ? t('main.home.claimBookingTitle', 'Claim Job Request?')
            : t('main.home.acceptBookingTitle', 'Accept Job Request?')
        }
        description={
          data?.status === 'request_sent'
            ? t('main.home.claimBookingMessage', 'Are you sure you want to claim this tractor service request?')
            : t('main.home.acceptBookingMessage', 'Are you sure you want to accept this tractor service request?')
        }
        confirmText={
          data?.status === 'request_sent'
            ? t('common.claim', 'Claim')
            : t('common.accept', 'Accept')
        }
        cancelText={t('common.cancel', 'Cancel')}
        isLoading={claimMutation.isPending || acceptMutation.isPending}
      />

      <ConfirmationModal
        visible={showRejectModal}
        onClose={() => setShowRejectModal(false)}
        onConfirm={handleConfirmReject}
        type="reject"
        title={t('main.home.rejectBookingTitle', 'Reject Job Request?')}
        description={t('main.home.rejectBookingMessage', 'Are you sure you want to reject this tractor service request?')}
        confirmText={t('common.reject', 'Reject')}
        cancelText={t('common.cancel', 'Cancel')}
        isLoading={rejectMutation.isPending}
      />
    </ScreenWrapper>
  );
};

export default JobRequestScreen;
