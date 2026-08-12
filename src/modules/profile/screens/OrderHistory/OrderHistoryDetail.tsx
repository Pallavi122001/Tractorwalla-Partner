import React from 'react';
import { View, Text, ScreenWrapper, SecondaryHeader, KeyboardWrapper, Image, EmptyState, Loader } from '@components';
import { useTheme } from '@theme';
import { useTranslation } from 'react-i18next';
import { createStyles } from './detailStyles';
import { useSupplierJobHistoryDetail, useSupplierProfile } from '@hooks';
import { getAbsoluteUrl } from '@utils/urlHelper';
import { JobLocationCard, BillSummary, ServiceCard } from '@components';
import { DocumentIcon } from '@assets/icons';
import { DummyUserImage } from '@assets/images';

const OrderHistoryDetailScreen = ({ route, navigation }: any) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);

  const jobId = route.params?.jobId;
  const { data: bookingDetailsResponse, isLoading } = useSupplierJobHistoryDetail(jobId, !!jobId);
  const { data: profileResponse } = useSupplierProfile();

  const liveRequest = bookingDetailsResponse?.job || bookingDetailsResponse?.request || bookingDetailsResponse;

  const shopAddress = profileResponse?.profile?.overview?.shopAddress || profileResponse?.profile?.shopLocation?.shopAddress || 'Address not specified';

  const getProductImageUrl = (img?: any) => {
    if (!img) return undefined;
    if (typeof img === 'string') return img;
    if (typeof img === 'object' && img.uri) return img.uri;
    return undefined;
  };

  const getAvatarSource = () => {
    const photoUrl = liveRequest?.customer?.profilePhotoUrl || liveRequest?.customer?.profilePhoto || liveRequest?.customer?.image || liveRequest?.customerProfilePhotoUrl || liveRequest?.customerProfilePhoto;
    if (photoUrl) {
      return { uri: getAbsoluteUrl(photoUrl) };
    }
    return DummyUserImage;
  };

  if (isLoading) {
    return (
      <ScreenWrapper withBottomInset={false}>
        <SecondaryHeader
          title={t('orderFlow.orderDetail', "Order Detail")}
          onBack={() => navigation.goBack()}
        />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Loader inline visible={true} message={t('common.loading', 'Loading details...')} />
        </View>
      </ScreenWrapper>
    );
  }

  if (!liveRequest) {
    return (
      <ScreenWrapper withBottomInset={false}>
        <SecondaryHeader
          title={t('orderFlow.orderDetail', "Order Detail")}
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

  const requestProducts = liveRequest.items || liveRequest.inventory?.parts || liveRequest.parts || [];
  const kits = requestProducts.map((p: any, idx: number) => {
    const rawImage = p.productImage || p.product_image || p.image || p.imageUrl || p.image_url || p.partImage || p.part_image || p.url || p.photo || p.photoUrl || p.product?.productImage || p.product?.image || p.product?.imageUrl || p.productId?.productImage || p.productId?.image || p.productId?.imageUrl;
    return {
      id: p.productId || p._id || p.id || p.productName || idx,
      title: p.name || p.productName || p.title || p.partName || t('orderFlow.requestedPart', 'Requested Part'),
      bullets: p.description ? [p.description] : p.bullets || [],
      tractorModel: liveRequest.vehicle?.name || liveRequest.vehicleName || liveRequest.tractorModel || '',
      brandLogoUrl: liveRequest.vehicle?.brandLogo || liveRequest.vehicle?.brandLogoUrl || liveRequest.brandLogoUrl || '',
      price: p.sellingPrice || p.price || p.total || 0,
      mrp: (p.mrp || p.product?.mrp) ? String((p.mrp || p.product?.mrp) * (p.quantity || p.qty || 1)) : undefined,
      strikePrice: (p.mrp || p.product?.mrp) ? String((p.mrp || p.product?.mrp) * (p.quantity || p.qty || 1)) : undefined,
      qty: p.quantity || p.qty || 1,
      image: getProductImageUrl(rawImage),
      checked: true
    };
  });

  const liveReqId = liveRequest.requestId || liveRequest.id || liveRequest._id || '';
  const displayId = liveRequest.partBookingReference || liveRequest.bookingReference || liveRequest.displayId || (liveReqId ? `ID: ${liveReqId.substring(Math.max(0, liveReqId.length - 6)).toUpperCase()}` : 'N/A');

  const completedDate = liveRequest.completedAt ? new Date(liveRequest.completedAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : null;

  const order = {
    customerName: liveRequest.customer?.name || liveRequest.customerName || liveRequest.serviceEngineer?.name || t('common.customer', 'Customer'),
    customerPhone: liveRequest.customer?.phone || liveRequest.customerPhone || null,
    distance: liveRequest.distanceKm ? `${liveRequest.distanceKm} ${t('common.kmAway', 'Km Away')}` : (liveRequest.distance || null),
    address: (typeof liveRequest.serviceLocation === 'string' ? liveRequest.serviceLocation : liveRequest.serviceLocation?.address) || liveRequest.serviceLocationSummary || liveRequest.address || shopAddress,
    id: displayId,
    bookingReference: liveRequest.bookingReference,
    partBookingReference: liveRequest.partBookingReference,
    completedAt: completedDate,
    status: liveRequest.status || '',
    tractorModel: liveRequest.vehicle?.name || liveRequest.vehicleName || liveRequest.tractorModel || t('common.modelNa', 'Model N/A'),
    billSummary: {
      itemTotal: liveRequest.pricing?.subtotal !== undefined ? liveRequest.pricing.subtotal : (liveRequest.subtotal !== undefined ? liveRequest.subtotal : liveRequest.itemTotal || 0),
      gstAmount: liveRequest.pricing?.gstAmount !== undefined ? liveRequest.pricing.gstAmount : (liveRequest.gstAmount !== undefined ? liveRequest.gstAmount : 0),
      totalEstimate: liveRequest.pricing?.totalAmount !== undefined ? liveRequest.pricing.totalAmount : (liveRequest.totalAmount !== undefined ? liveRequest.totalAmount : 0),
    }
  };

  return (
    <ScreenWrapper withBottomInset={false}>
      <SecondaryHeader
        title={t('orderFlow.orderDetail', "Order Detail")}
        onBack={() => navigation.goBack()}
      />

      <KeyboardWrapper contentContainerStyle={styles.innerContent}>
        {/* Customer Info Card */}
        <View style={styles.mainOverviewCard}>
          <View style={styles.customerRow}>
            <Image source={getAvatarSource() as any} style={styles.avatar} />
            <View style={styles.customerInfo}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <Text variant="semiBold" size={15} numberOfLines={1} style={{ flex: 1, color: theme.colors.textPrimary }}>{order.customerName}</Text>
              </View>
              {!!order.customerPhone && (
                <Text size={13} color={theme.colors.gray600} style={{ marginTop: 2 }}>{order.customerPhone}</Text>
              )}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, gap: 8 }}>
                <Text size={12} color={theme.colors.gray500} numberOfLines={1} style={{ flex: 1 }}>
                  ID: {order.partBookingReference || order.bookingReference || order.id}
                </Text>
                {!!order.completedAt && (
                  <Text size={11} color={theme.colors.gray400}>{order.completedAt}</Text>
                )}
              </View>
              <View style={styles.statusBadges}>
                {!!order.distance && (
                  <View style={styles.distanceBadge}>
                    <Text size={10} color={theme.colors.gray600}>{order.distance}</Text>
                  </View>
                )}
                {!!order.status && (
                  <View style={[styles.distanceBadge, { backgroundColor: theme.colors.lightgreen }]}>
                    <Text size={10} color={theme.colors.brandGreen} style={{ textTransform: 'capitalize' }}>{order.status}</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        </View>

        <JobLocationCard
          address={order.address}
          distance={order.distance}
        />

        {/* Parts Requested Section */}
        <View style={styles.partsSection}>
          <View style={styles.sectionHeader}>
            <Text variant="medium" size={14}>{t('orderFlow.partsRequested', "Parts Requested")}</Text>
          </View>

          <View style={styles.partsCard}>
            <View style={styles.tractorModelHeader}>
              {(liveRequest?.vehicle?.brandLogo || liveRequest?.brandLogoUrl) ? (
                <Image
                  source={{ uri: getAbsoluteUrl(liveRequest?.vehicle?.brandLogo || liveRequest?.brandLogoUrl) }}
                  style={[styles.brandLogo, { width: 24, height: 24 }]}
                  resizeMode="contain"
                />
              ) : null}
              <Text variant="semiBold" size={16} color={theme.colors.textPrimary}>
                {order.tractorModel}
              </Text>
            </View>

            {kits.map((kit: any) => (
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
    </ScreenWrapper>
  );
};



export default OrderHistoryDetailScreen;
