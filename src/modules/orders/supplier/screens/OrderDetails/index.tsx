import React, { useState } from 'react';
import { View, Text, Button, ScreenWrapper, SecondaryHeader, KeyboardWrapper, ScreenFooter, Image, JobLocationCard, TouchableOpacity, BillSummary, ServiceCard, EmptyState, Loader, ConfirmationModal } from '@components';
import { useTheme } from '@theme';
import { useTranslation } from 'react-i18next';
import { createStyles } from './styles';
import { CallIcon, DocumentIcon } from '@assets/icons';

import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Platform, Alert, Linking } from 'react-native';
import { useSupplierPartBookingDetails, useAcceptSupplierPartBooking, useRejectSupplierPartBooking } from '@hooks';
import { getAbsoluteUrl } from '@utils/urlHelper';
import { DummyUserImage } from '@assets/images';


const OrderDetailsScreen = ({ route, navigation }: any) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);

  const partId = route.params?.partId || route.params?.orderId;
  const { data: bookingDetailsResponse, isLoading } = useSupplierPartBookingDetails(partId, !!partId);
  const liveRequest = bookingDetailsResponse?.request;

  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);

  const getProductImageUrl = (img?: string) => {
    if (!img) return undefined;
    return { uri: getAbsoluteUrl(img) };
  };

  const acceptMutation = useAcceptSupplierPartBooking({
    onSuccess: () => {
      Alert.alert(
        t('common.success', 'Success'),
        t('main.home.bookingAccepted', 'Booking request accepted successfully.'),
        [{ text: 'OK', onPress: () => navigation.navigate('SupplierOrderTracking', { orderId: partId }) }]
      );
    },
    onError: (err: any) => {
      console.error("Failed to accept booking:", err);
      Alert.alert(t('common.error', 'Error'), t('main.home.acceptFailed', 'Failed to accept booking. Please try again.'));
    }
  });

  const rejectMutation = useRejectSupplierPartBooking({
    onSuccess: () => {
      Alert.alert(
        t('common.success', 'Success'),
        t('main.home.bookingRejected', 'Booking request rejected successfully.'),
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    },
    onError: (err: any) => {
      console.error("Failed to reject booking:", err);
      Alert.alert(t('common.error', 'Error'), t('main.home.rejectFailed', 'Failed to reject booking. Please try again.'));
    }
  });

  const handleAcceptPress = () => {
    if (partId) {
      setShowAcceptModal(true);
    } else {
      navigation.navigate('SupplierOrderTracking', { orderId: partId });
    }
  };

  const handleConfirmAccept = () => {
    setShowAcceptModal(false);
    if (partId) {
      acceptMutation.mutate(partId);
    }
  };

  const handleRejectPress = () => {
    if (partId) {
      setShowRejectModal(true);
    } else {
      navigation.navigate('HelpCenter');
    }
  };

  const handleConfirmReject = () => {
    setShowRejectModal(false);
    if (partId) {
      rejectMutation.mutate(partId);
    }
  };

  const handleCallCustomer = () => {
    const phone = liveRequest?.customerPhone;
    if (phone) {
      let formattedPhone = phone;
      if (phone.startsWith('91') && phone.length === 12) {
        formattedPhone = '+' + phone;
      } else if (!phone.startsWith('+')) {
        formattedPhone = '+91' + phone;
      }
      Linking.openURL(`tel:${formattedPhone}`).catch(err => {
        console.error("Failed to open dialer:", err);
        Alert.alert(t('common.error', 'Error'), 'Could not open phone dialer.');
      });
    } else {
      Alert.alert(t('common.error', 'Error'), 'Phone number not available.');
    }
  };

  const getAvatarSource = () => {
    const photoUrl = liveRequest?.customerProfilePhotoUrl || liveRequest?.serviceEngineer?.profilePhotoUrl;
    if (photoUrl) {
      return { uri: getAbsoluteUrl(photoUrl) };
    }
    return DummyUserImage;
  };

  const [checkedKits, setCheckedKits] = useState<Record<string | number, boolean>>({});

  const toggleKit = (id: number | string) => {
    setCheckedKits(prev => ({ ...prev, [id]: !prev[id] }));
  };



  if (isLoading || !liveRequest) {
    return (
      <ScreenWrapper withBottomInset={false}>
        <SecondaryHeader
          title={t('orderFlow.requestDetails', "Request Details")}
          onBack={() => navigation.goBack()}
        />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Loader inline visible={true} message={t('orderFlow.loading', 'Loading request details...')} />
        </View>
      </ScreenWrapper>
    );
  }

  if (!liveRequest) {
    return (
      <ScreenWrapper withBottomInset={false}>
        <SecondaryHeader
          title={t('orderFlow.requestDetails', "Request Details")}
          onBack={() => navigation.goBack()}
        />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <EmptyState
            icon={<DocumentIcon size={64} color={theme.colors.gray300} />}
            title={t('orderFlow.requestNotFound', 'Request details not found.')}
            subtitle={t('orderFlow.requestNotFoundDesc', 'The request you are looking for does not exist or has been removed.')}
          />
        </View>
      </ScreenWrapper>
    );
  }

  const requestProducts = liveRequest.items || [];

  const kits = requestProducts.map((p, idx) => {
    const kitId = p.productId || p.productName || idx;
    const isChecked = checkedKits[kitId] !== false; // default true
    return {
      id: kitId,
      title: p.name || p.productName || 'Requested Part',
      bullets: p.description ? [p.description] : [],
      price: p.price || 0,
      mrp: p.mrp ? String(p.mrp * (p.quantity || 1)) : undefined,
      strikePrice: p.mrp ? String(p.mrp * (p.quantity || 1)) : undefined,
      qty: p.quantity || 1,
      image: getProductImageUrl(p.productImage),
      checked: isChecked
    };
  });

  const liveReqId = liveRequest.requestId || '';
  const order = {
    customerName: liveRequest.customerName || liveRequest.serviceEngineer?.name || '',
    distance: (liveRequest.distanceKm !== undefined && liveRequest.distanceKm !== null) ? `${liveRequest.distanceKm} Km Away` : '',
    address: liveRequest.serviceLocationSummary || '',
    id: liveRequest.partBookingReference || (liveReqId ? `ID: ${liveReqId.substring(Math.max(0, liveReqId.length - 6)).toUpperCase()}` : ''),
    tractorModel: liveRequest.vehicleName || '',
    initialRegion: (liveRequest.customerLocation?.latitude && liveRequest.customerLocation?.longitude) ? {
      latitude: liveRequest.customerLocation.latitude,
      longitude: liveRequest.customerLocation.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    } : null,
    billSummary: {
      itemTotal: liveRequest.subtotal || 0,
      gstAmount: liveRequest.gstAmount || 0,
      totalEstimate: liveRequest.totalAmount || 0,
    }
  };

  const allPartsChecked = kits.every(kit => kit.checked);

  return (
    <ScreenWrapper withBottomInset={false}>
      <SecondaryHeader
        title={t('orderFlow.requestDetails', "Request Details")}
        onBack={() => navigation.goBack()}
        rightIcon={
          <TouchableOpacity style={styles.headerCallIcon} onPress={handleCallCustomer}>
            <CallIcon size={20} color={theme.colors.white} />
          </TouchableOpacity>
        }
      />

      <KeyboardWrapper contentContainerStyle={styles.innerContent}>
        {/* Customer & Map Overview */}
        <View style={styles.mainOverviewCard}>
          <View style={styles.customerRow}>
            <Image source={getAvatarSource()} style={styles.avatar} />
            <View style={styles.customerInfo}>
              <Text variant="semiBold" size={16} numberOfLines={1}>{order.customerName}</Text>
              <Text size={12} color={theme.colors.gray400}>{(() => { const raw = order.id || ''; const parts = raw.split(' '); return parts.slice(0, 9).join(' ') + (parts.length > 9 ? '...' : ''); })()}</Text>
            </View>
          </View>

          {order.initialRegion && (
            <View style={styles.mapPreviewContainer}>
              <MapView
                provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                style={styles.mapImage}
                initialRegion={order.initialRegion}
                scrollEnabled={true}
                zoomEnabled={true}
              >
                <Marker coordinate={{ latitude: order.initialRegion.latitude, longitude: order.initialRegion.longitude }} />
              </MapView>
              <TouchableOpacity
                style={styles.viewMapLink}
                onPress={() => {
                  const lat = order.initialRegion!.latitude;
                  const lng = order.initialRegion!.longitude;
                  const label = 'Customer Location';
                  const url = Platform.select({
                    ios: `maps:0,0?q=${label}@${lat},${lng}`,
                    android: `geo:0,0?q=${lat},${lng}(${label})`
                  });
                  if (url) {
                    Linking.openURL(url).catch(() => Alert.alert(t('common.error', 'Error'), 'Could not open map.'));
                  }
                }}
              >
                <Text size={11} color={theme.colors.DeepGreen}>View Map →</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <JobLocationCard
          address={order.address}
          distance={order.distance}
        />

        {/* Dynamic Notes Section */}
        {!!liveRequest.notes && (
          <View style={[styles.partsSection, { marginBottom: 16 }]}>
            <View style={styles.sectionHeader}>
              <Text variant="medium" size={14}>{t('orderFlow.notes', "Notes / Instructions")}</Text>
            </View>
            <View style={styles.partsCard}>
              <Text size={14} color={theme.colors.textPrimary}>
                {liveRequest.notes}
              </Text>
            </View>
          </View>
        )}

        <View style={styles.partsSection}>
          <View style={styles.sectionHeader}>
            <Text variant="medium" size={14}>{t('orderFlow.partsRequested', "Parts Requested")}</Text>
          </View>

          <View style={styles.partsCard}>
            <View style={styles.tractorModelHeader}>
              {liveRequest?.brandLogoUrl ? (
                <Image
                  source={{ uri: getAbsoluteUrl(liveRequest.brandLogoUrl) }}
                  style={[styles.brandLogo, { width: 24, height: 24 }]}
                  resizeMode="contain"
                />
              ) : null}
              <Text variant="semiBold" size={16} color={theme.colors.textPrimary}>
                {order.tractorModel}
              </Text>
            </View>

            <Text size={12} color={theme.colors.errorRed} style={{ marginTop: 12, marginBottom: 12 }}>
              {t('orderFlow.allPartsCheckedWarning', "All Parts Should be mark as checked to accept the Request.*")}
            </Text>

            {kits.map(kit => (
              <ServiceCard
                key={kit.id}
                item={kit}
                onPress={() => toggleKit(kit.id)}
                showButton={false}
                isAdded={kit.checked}
                containerStyle={{ marginBottom: 12 }}
              />
            ))}
          </View>
        </View>

        <BillSummary
          itemTotal={order.billSummary.itemTotal}
          gstAmount={order.billSummary.gstAmount}
          gstLabel={t('orderFlow.gstAmount', 'GST')}
          totalEstimate={order.billSummary.totalEstimate}
          containerStyle={{ marginBottom: 20 }}
        />
      </KeyboardWrapper>

      {liveRequest.status === 'pending_supplier' ? (
        <ScreenFooter>
          <View style={styles.footerButtons}>
            <Button
              title={acceptMutation.isPending ? t('common.accepting', 'Accepting...') : t('orderFlow.acceptRequest', "Accept Request")}
              onPress={handleAcceptPress}
              loading={acceptMutation.isPending}
              style={styles.acceptBtn}
              disabled={!allPartsChecked}
            />
            <Button
              title={rejectMutation.isPending ? t('common.rejecting', 'Rejecting...') : t('common.reject', "Reject")}
              variant="outline"
              onPress={handleRejectPress}
              loading={rejectMutation.isPending}
              style={styles.rejectBtn}
              textStyle={{ color: theme.colors.gray500 }}
            />
          </View>
        </ScreenFooter>
      ) : liveRequest.status === 'accepted' ? (
        <ScreenFooter>
          <Button
            title={t('orderFlow.goToTracking', "Go to Tracking")}
            onPress={() => navigation.navigate('SupplierOrderTracking', { orderId: partId })}
            style={{ width: '100%' }}
          />
        </ScreenFooter>
      ) : null}

      <ConfirmationModal
        visible={showAcceptModal}
        onClose={() => setShowAcceptModal(false)}
        onConfirm={handleConfirmAccept}
        type="accept"
        title={t('main.home.acceptSupplierRequestTitle', 'Accept Request?')}
        description={t('main.home.acceptSupplierRequestMessage', 'Are you sure you want to accept this booking request?')}
        confirmText={t('common.accept', 'Accept')}
        cancelText={t('common.cancel', 'Cancel')}
        isLoading={acceptMutation.isPending}
      />

      <ConfirmationModal
        visible={showRejectModal}
        onClose={() => setShowRejectModal(false)}
        onConfirm={handleConfirmReject}
        type="reject"
        title={t('main.home.rejectSupplierRequestTitle', 'Reject Request?')}
        description={t('main.home.rejectSupplierRequestMessage', 'Are you sure you want to reject this booking request?')}
        confirmText={t('common.reject', 'Reject')}
        cancelText={t('common.cancel', 'Cancel')}
        isLoading={rejectMutation.isPending}
      />
    </ScreenWrapper>
  );
};

export default OrderDetailsScreen;
