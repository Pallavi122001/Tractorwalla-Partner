import React from 'react';
import { View, Text, Button, ScreenWrapper, SecondaryHeader, KeyboardWrapper, ScreenFooter, Image, TouchableOpacity, BillSummary, ServiceCard, EmptyState, Loader, Shimmer } from '@components';
import { useTheme } from '@theme';
import { useTranslation } from 'react-i18next';
import { createStyles } from './styles';
import { CallIcon, CloseIcon, CheckIcon, DocumentIcon, PhoneIcon } from '@assets/icons';

import { Alert, Linking, Platform } from 'react-native';
import { useSupplierPartBookingDetails } from '@hooks';
import { getAbsoluteUrl } from '@utils/urlHelper';
import { DummyUserImage } from '@assets/images';


const OrderTrackingScreen = ({ route, navigation }: any) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);

  const partId = route.params?.orderId || route.params?.partId;
  const { data: bookingDetailsResponse, isLoading } = useSupplierPartBookingDetails(partId, !!partId);
  const liveRequest = bookingDetailsResponse?.request;

  const getProductImageUrl = (img?: string) => {
    if (!img) return undefined;
    return { uri: getAbsoluteUrl(img) };
  };



  const handleCancelPress = () => {
    navigation.navigate('HelpCenter', {
      partId,
      partBookingReference: liveRequest?.partBookingReference,
    });
  };

  const handleMarkHandedOver = () => {
    navigation.navigate('SupplierOrderOTP', { orderId: partId });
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

  const handleOpenMaps = () => {
    const lat = liveRequest?.customerLocation?.latitude;
    const lng = liveRequest?.customerLocation?.longitude;
    const address = encodeURIComponent(order?.address || '');
    let url = '';

    if (lat && lng) {
      url = Platform.select({
        ios: `maps:0,0?q=Customer Location@${lat},${lng}`,
        android: `geo:0,0?q=${lat},${lng}(Customer Location)`
      }) || `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    } else if (address) {
      url = `https://www.google.com/maps/search/?api=1&query=${address}`;
    }

    if (url) {
      Linking.openURL(url).catch(err => {
        console.error("Failed to open map:", err);
        Alert.alert(t('common.error', 'Error'), 'Could not open maps application.');
      });
    }
  };

  const getAvatarSource = () => {
    const photoUrl = liveRequest?.customerProfilePhotoUrl || liveRequest?.serviceEngineer?.profilePhotoUrl;
    if (photoUrl) {
      return { uri: getAbsoluteUrl(photoUrl) };
    }
    return DummyUserImage;
  };

  if (isLoading || !liveRequest) {
    return (
      <ScreenWrapper withBottomInset={false}>
        <SecondaryHeader
          title={t('orderFlow.reached', "Reached")}
          onBack={() => navigation.goBack()}
        />
        <View style={{ flex: 1, padding: 16, gap: 16 }}>
          {/* Customer Info Shimmer */}
          <View style={{ backgroundColor: theme.colors.white, borderRadius: 12, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
              <Shimmer width={50} height={50} borderRadius={25} />
              <View style={{ flex: 1, marginLeft: 12, gap: 8 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Shimmer width="50%" height={16} borderRadius={4} />
                  <Shimmer width="25%" height={12} borderRadius={4} />
                </View>
                <Shimmer width="30%" height={12} borderRadius={4} />
              </View>
            </View>
            <Shimmer width="100%" height={40} borderRadius={8} />
          </View>

          {/* Parts Requested Shimmer */}
          <View style={{ backgroundColor: theme.colors.white, borderRadius: 12, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 }}>
            <Shimmer width="40%" height={16} borderRadius={4} style={{ marginBottom: 16 }} />
            <Shimmer width="30%" height={20} borderRadius={4} style={{ marginBottom: 12 }} />

            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              <Shimmer width={60} height={60} borderRadius={8} />
              <View style={{ flex: 1, marginLeft: 12, gap: 8 }}>
                <Shimmer width="70%" height={16} borderRadius={4} />
                <Shimmer width="40%" height={12} borderRadius={4} />
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                  <Shimmer width="30%" height={16} borderRadius={4} />
                  <Shimmer width="20%" height={16} borderRadius={4} />
                </View>
              </View>
            </View>
          </View>

          {/* Bill Summary Shimmer */}
          <View style={{ backgroundColor: theme.colors.white, borderRadius: 12, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 }}>
            <Shimmer width="40%" height={16} borderRadius={4} style={{ marginBottom: 16 }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}><Shimmer width="30%" height={14} borderRadius={4} /><Shimmer width="20%" height={14} borderRadius={4} /></View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}><Shimmer width="30%" height={14} borderRadius={4} /><Shimmer width="20%" height={14} borderRadius={4} /></View>
            <View style={{ height: 1, backgroundColor: theme.colors.gray200, marginVertical: 8 }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Shimmer width="35%" height={16} borderRadius={4} /><Shimmer width="25%" height={16} borderRadius={4} /></View>
          </View>
        </View>
      </ScreenWrapper>
    );
  }

  if (!liveRequest) {
    return (
      <ScreenWrapper withBottomInset={false}>
        <SecondaryHeader
          title={t('orderFlow.reached', "Reached")}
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
    return {
      id: p.productId || p.productName || idx,
      title: p.name || p.productName || 'Requested Part',
      bullets: p.description ? [p.description] : [],
      price: p.price || 0,
      mrp: p.mrp ? String(p.mrp * (p.quantity || 1)) : undefined,
      strikePrice: p.mrp ? String(p.mrp * (p.quantity || 1)) : undefined,
      qty: p.quantity || 1,
      image: getProductImageUrl(p.productImage),
      checked: true
    };
  });

  const liveReqId = liveRequest.requestId || '';
  const order = {
    customerName: liveRequest.customerName || liveRequest.serviceEngineer?.name || '',
    distance: (liveRequest.distanceKm !== undefined && liveRequest.distanceKm !== null) ? `${liveRequest.distanceKm} Km Away` : '',
    address: liveRequest.serviceLocationSummary || '',
    id: liveRequest.partBookingReference || (liveReqId ? `ID: ${liveReqId.substring(Math.max(0, liveReqId.length - 6)).toUpperCase()}` : ''),
    tractorModel: liveRequest.vehicleName || '',
    billSummary: {
      itemTotal: liveRequest.subtotal || 0,
      gstAmount: liveRequest.gstAmount || 0,
      totalEstimate: liveRequest.totalAmount || 0,
    }
  };

  return (
    <ScreenWrapper withBottomInset={false}>
      <SecondaryHeader
        title={t('orderFlow.reached', "Reached")}
        onBack={() => navigation.goBack()}
        rightIcon={
          <TouchableOpacity style={styles.headerRejectBtn} onPress={handleCancelPress}>
            <Text size={12} color={theme.colors.errorRed} variant="medium">Reject</Text>
            <CloseIcon size={14} color={theme.colors.errorRed} style={{ marginLeft: 4 }} />
          </TouchableOpacity>
        }
      />

      <KeyboardWrapper contentContainerStyle={styles.innerContent}>
        {/* Customer Info Card */}
        <View style={styles.mainOverviewCard}>
          <View style={styles.customerRow}>
            <Image source={getAvatarSource()} style={styles.avatar} />
            <View style={styles.customerInfo}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <Text variant="semiBold" size={14} numberOfLines={1} style={{ flex: 1, marginRight: 8 }}>{order.customerName}</Text>
                <Text size={11} color={theme.colors.gray500} style={{ flexShrink: 0 }} numberOfLines={1}>{order.id}</Text>
              </View>

              <TouchableOpacity onPress={handleOpenMaps} style={{ marginVertical: 4 }}>
                <Text size={12} color={theme.colors.gray500}>{order.address}</Text>
              </TouchableOpacity>

              <View style={styles.statusBadges}>
                {!!order.distance && (
                  <View style={styles.distanceBadge}>
                    <Text size={10} color={theme.colors.gray600}>{order.distance}</Text>
                  </View>
                )}
              </View>
            </View>
          </View>

          <Button
            title={t('common.call', "Call")}
            onPress={handleCallCustomer}
            leftIcon={<PhoneIcon size={18} color={theme.colors.white} />}
            style={styles.callBtn}
          />
        </View>

        {/* Parts Requested Section */}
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

            {kits.map(kit => (
              <ServiceCard
                key={kit.id}
                item={kit}
                onPress={() => { }}
                showButton={false}
                isAdded={kit.checked}
                containerStyle={{ marginTop: 12 }}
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

      <ScreenFooter>
        <Button
          title={t('orderFlow.markHandedOver', "Mark Handed Over")}
          onPress={handleMarkHandedOver}
          leftIcon={<CheckIcon size={18} color={theme.colors.white} />}
          style={styles.handedOverBtn}
        />
      </ScreenFooter>
    </ScreenWrapper>
  );
};

export default OrderTrackingScreen;
