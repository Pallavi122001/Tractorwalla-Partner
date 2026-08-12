import { ScrollView, Image, Alert, RefreshControl, ActivityIndicator } from 'react-native';
import React, { useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  ScreenWrapper,
  SecondaryHeader,
  EmptyState,
  Loader,
  Shimmer,
} from '@components';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useTheme, useThemedStyles } from '@theme';
import {
  LocationIcon,
  DistanceArrowIcon,
  BagtimerIcon,
} from '@assets/icons';
import { createStyles } from '../Home/styles';
import { useSupplierPartBookings } from '@hooks';
import { useNetworkStore } from '@store/useNetworkStore';
import { DummyUserImage } from '@assets/images';
import { getAbsoluteUrl } from '@utils/urlHelper';

const AllJobsScreen = () => {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const isOffline = useNetworkStore((state) => state.isOffline);

  const { data: bookingsResponse, isLoading, refetch } = useSupplierPartBookings();
  const [refreshing, setRefreshing] = useState(false);

  const bookings = bookingsResponse?.requests || [];

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      refetch();
    });
    return unsubscribe;
  }, [navigation, refetch]);

  return (
    <ScreenWrapper
      withBottomInset={false}
      statusBarColor={theme.colors.DeepGreen}
      barStyle="light-content"
    >
      <SecondaryHeader
        title={t('main.home.allIncomingRequests', 'Incoming Orders')}
        titleColor={theme.colors.white}
        backgroundColor={theme.colors.DeepGreen}
        backIconColor={theme.colors.white}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingHorizontal: 16, paddingTop: 16 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.DeepGreen]}
            tintColor={theme.colors.DeepGreen}
          />
        }
      >
        {isLoading ? (
          <View style={{ gap: 12 }}>
            {[1, 2, 3].map((item) => (
              <View key={item} style={[styles.jobCard, { padding: 16, gap: 12 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Shimmer width={44} height={44} borderRadius={22} />
                  <View style={{ flex: 1, gap: 6 }}>
                    <Shimmer width="60%" height={16} />
                    <Shimmer width="40%" height={12} />
                  </View>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                  <Shimmer width="30%" height={16} />
                  <Shimmer width="20%" height={20} />
                </View>
              </View>
            ))}
          </View>
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={<BagtimerIcon size={64} color={theme.colors.gray300} />}
            title={t('main.home.noIncomingRequests', 'No Incoming Requests')}
            subtitle={t('main.home.noIncomingRequestsDesc', 'Active booking requests will appear here.')}
          />
        ) : (
          bookings.map((request) => {
            const reqId = request.requestId || '';
            const rawDisplayId = request.partBookingReference || (reqId ? `ID: ${reqId.substring(Math.max(0, reqId.length - 6)).toUpperCase()}` : 'N/A');
            const displayId = rawDisplayId.length > 12 ? rawDisplayId.substring(0, 5) + '...' + rawDisplayId.substring(rawDisplayId.length - 4) : rawDisplayId;
            const name = request.customerName || request.serviceEngineer?.name || '';
            const address = request.serviceLocationSummary || '';
            const distance = (request.distanceKm !== undefined && request.distanceKm !== null) ? `${request.distanceKm} Km Away` : '';
            const tractorModel = request.vehicleName || '';
            const value = `₹${request.subtotal !== undefined && request.subtotal !== null ? request.subtotal : (request.totalAmount || 0)}`;

            return (
              <TouchableOpacity
                key={reqId}
                style={styles.jobCard}
                onPress={() => {
                  if (isOffline) {
                    Alert.alert(
                      t('common.offline', 'Offline'),
                      t('common.offlineMessage', 'Please check your internet connection to view details.')
                    );
                    return;
                  }
                  if (request.status === 'accepted') {
                    navigation.navigate('SupplierOrderTracking', { orderId: reqId });
                  } else {
                    navigation.navigate('SupplierOrderDetails', { partId: reqId });
                  }
                }}
              >
                <View style={styles.jobMainInfo}>
                  <Image source={request.customerProfilePhotoUrl || request.serviceEngineer?.profilePhotoUrl ? { uri: getAbsoluteUrl(request.customerProfilePhotoUrl || request.serviceEngineer?.profilePhotoUrl) } : DummyUserImage} style={styles.customerAvatar} />
                  <View style={styles.customerDetails}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text variant="semiBold" size={14} color={theme.colors.textPrimary} style={{ flexShrink: 1, marginRight: 8 }} numberOfLines={1}>{name}</Text>
                      <Text size={10} color={theme.colors.gray400} style={{ flexShrink: 0 }}>{displayId}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                      <LocationIcon size={12} color={theme.colors.orangeAccent} />
                      <Text size={12} color={theme.colors.gray500} style={{ marginLeft: 4, flexShrink: 1 }} numberOfLines={1}>
                        {address && address.length > 30 ? address.substring(0, 30) + '...' : address}
                      </Text>
                    </View>
                    <View style={[styles.distanceBadge, { flexShrink: 1 }]}>
                      <DistanceArrowIcon size={10} color={theme.colors.gray600} />
                      <Text size={10} color={theme.colors.gray600} style={{ marginLeft: 4, flexShrink: 1 }} numberOfLines={1}>{distance}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.dottedDivider} />

                <View style={styles.infoRow}>
                  <Text size={12} color={theme.colors.gray500} style={{ flexShrink: 1 }}>{t('main.home.tractorModel', 'Tractor Model')}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1 }}>
                    {request.brandLogoUrl ? (
                      <Image source={{ uri: getAbsoluteUrl(request.brandLogoUrl) }} style={{ width: 16, height: 16, marginRight: 4 }} resizeMode="contain" />
                    ) : null}
                    <Text variant="semiBold" size={12} color={theme.colors.textPrimary} style={{ textAlign: 'right' }} numberOfLines={1}>{tractorModel}</Text>
                  </View>
                </View>
                <View style={styles.infoRow}>
                  <Text size={12} color={theme.colors.gray500}>{t('main.home.value', 'Value')}</Text>
                  <Text variant="semiBold" size={16} color={theme.colors.successDeep}>{value}</Text>
                </View>

                <View style={[styles.btnReject, { width: '100%', marginTop: 12, borderWidth: 1, borderColor: theme.colors.gray200, backgroundColor: theme.colors.white, height: 40, justifyContent: 'center', alignItems: 'center', borderRadius: 8 }]}>
                  <Text size={14} variant="medium" color={theme.colors.gray600}>
                    {request.status === 'accepted' ? t('orderFlow.trackOrder', 'Track Order') : t('common.viewDetails', 'View Details')}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </ScreenWrapper>
  );
};

export default AllJobsScreen;
