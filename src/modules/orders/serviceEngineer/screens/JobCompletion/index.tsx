import React from 'react';
import { Image, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  ScreenWrapper,
  SecondaryHeader,
  ServiceCard,
  Button,
  KeyboardWrapper,
} from '@components';
import { useTheme, useThemedStyles } from '@theme';
import { useTranslation } from 'react-i18next';
import { createStyles } from './styles';
import { useEngineerOpenBookingDetails, useEngineerBookingParts } from '@hooks';
import { getAbsoluteUrl } from '@utils/urlHelper';
import { DummyUserImage } from '@assets/images';

const JobCompletion = ({ navigation, route }: any) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const bookingId = route?.params?.bookingId;
  const { data: bookingDetail, isLoading: isBookingLoading, refetch: refetchBooking } = useEngineerOpenBookingDetails(bookingId, !!bookingId);
  const data = bookingDetail?.booking;

  const { data: partsDetail, isLoading: isPartsLoading, refetch: refetchParts } = useEngineerBookingParts(bookingId, !!bookingId);
  const partsList = partsDetail?.partRequest?.items || partsDetail?.parts || partsDetail?.result || partsDetail?.items || (Array.isArray(partsDetail) ? partsDetail : []);

  useFocusEffect(
    React.useCallback(() => {
      if (bookingId) {
        refetchBooking();
        refetchParts();
      }
    }, [bookingId, refetchBooking, refetchParts])
  );

  const isLoading = isBookingLoading || isPartsLoading || !data;

  const hasParts = route?.params?.hasParts !== false;

  const tractorName = data?.vehicle?.label ||
    (data?.vehicle?.brand?.name ? `${data.vehicle.brand.name} ${data.vehicle.model?.name || ''}` : null) ||
    data?.tractor || '';

  if (isLoading) {
    return (
      <ScreenWrapper>
        <SecondaryHeader
          title="Job Completed"
          onBack={() => navigation.goBack()}
        />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={theme.colors.DeepGreen} />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <SecondaryHeader
        title="Job Completed"
        onBack={() => navigation.goBack()}
      />

      <KeyboardWrapper contentContainerStyle={styles.scrollContent}>
        {/* Customer Info */}
        <View style={styles.customerCard}>
          {data?.customer?.profilePhotoUrl || data?.customerProfilePhoto ? (
            <Image
              source={{ uri: getAbsoluteUrl(data?.customer?.profilePhotoUrl || data?.customerProfilePhoto) }}
              style={styles.avatar}
            />
          ) : (
            <Image
              source={DummyUserImage}
              style={styles.avatar}
            />
          )}
          <View style={styles.customerInfo}>
            <View style={styles.headerRow}>
              <Text variant="semiBold" size={16} color={theme.colors.textPrimary} style={styles.customerName}>
                {data?.customer?.name || data?.customerName || ''}
              </Text>
              <Text size={10} color={theme.colors.gray400} style={styles.jobId}>
                ID: {(() => { const raw = data?.displayId || data?.bookingReference || data?.id || data?._id || ''; const parts = raw.split(' '); return parts.slice(0, 9).join(' ') + (parts.length > 9 ? '...' : ''); })()}
              </Text>
            </View>
            <Text size={12} color={theme.colors.gray500}>
              {data?.serviceLocationSummary || data?.address || data?.customerAddress || ''}
            </Text>
          </View>
        </View>

        {/* Book Service Section */}
        <View style={styles.section}>
          <Text variant="semiBold" size={14} color={theme.colors.textPrimary} style={styles.sectionTitle}>
            Book Service
          </Text>
          <ServiceCard
            item={{
              title: data?.serviceTitle || data?.service?.title || data?.service?.name || data?.categoryName || data?.type || data?.serviceType || t('main.home.bookService', 'Book Service'),
              includes: data?.includes || data?.service?.includes || [],
              bullets: data?.includes || data?.service?.includes || data?.serviceBullets || data?.bullets || [],
              description: data?.issueDescription || data?.description || data?.service?.description || undefined,
              tractorModel: tractorName,
              price: data?.service?.price || data?.pricing?.grandTotal || data?.price || undefined,
              mrp: data?.service?.mrp || data?.servicePackage?.mrp || data?.mrp || data?.service?.strikePrice || data?.strikePrice || undefined,
              strikePrice: data?.service?.mrp || data?.servicePackage?.mrp || data?.mrp || data?.service?.strikePrice || data?.strikePrice || undefined,
              brandLogoUrl: data?.vehicle?.brandLogoUrl || data?.brandLogoUrl || undefined,
              rating: undefined,
              image: data?.serviceImageUrl || data?.service?.imageUrl || data?.service?.image || data?.imageUrl || undefined,
            }}
            onPress={() => { }}
            showButton={false}
          />
        </View>

        {/* Parts Added Section */}
        {hasParts && partsList.length > 0 && (
          <View style={styles.section}>
            <Text variant="semiBold" size={14} color={theme.colors.textPrimary} style={styles.sectionTitle}>
              Parts Added by Mechanic
            </Text>
            {partsList.map((item: any, idx: number) => {
              const product = (item.product && typeof item.product === 'object') ? item.product :
                (item.productId && typeof item.productId === 'object') ? item.productId :
                  item;
              const brandName = typeof product.brand === 'object' ? product.brand?.name : (product.brandName || product.brand);
              const modelName = typeof product.model === 'object' ? product.model?.name : (product.modelName || product.model);
              const tModel = [brandName, modelName].filter(Boolean).join(' ');
              const title = item.name || item.partName || product.name || product.title || item.title || item.productName || 'Added Part';

              const itemQty = Number(
                item.quantity ??
                item.qty ??
                item.count ??
                item.productQuantity ??
                product.quantity ??
                product.qty ??
                1
              );

              const unitPrice = Number(item.price || product.price || 0);
              const gstAmount = Number(item.gstAmount || product.gstAmount || 0);
              const totalWithGst = Number(item.totalWithGST || product.totalWithGST || 0);

              const totalPrice = totalWithGst > 0
                ? totalWithGst
                : (item.totalPrice || product.totalPrice
                  ? Number(item.totalPrice || product.totalPrice)
                  : (unitPrice ? (unitPrice + gstAmount) * itemQty : 0));

              const itemMrp = item.mrp || product.mrp || item.strikePrice || product.strikePrice;
              const totalMrp = itemMrp ? Number(itemMrp) * itemQty : undefined;

              const descriptionText = item.description || product.description || undefined;

              const detailsBullets: string[] = [];
              if (descriptionText) {
                detailsBullets.push(descriptionText);
              }
              if (unitPrice > 0 && gstAmount > 0) {
                detailsBullets.push(`Base: ₹${unitPrice * itemQty} + GST: ₹${gstAmount * itemQty}`);
              } else if (item.gstRate || product.gstRate) {
                detailsBullets.push(`GST: ${item.gstRate || product.gstRate}% included`);
              }

              let img: any = getAbsoluteUrl(item.productImage || item.partImage || item.image || product.productImage || product.image) || undefined;

              return (
                <ServiceCard
                  key={item._id || item.id || product._id || product.id || String(idx)}
                  item={{
                    id: item._id || item.id || product._id || product.id || String(idx),
                    title,
                    bullets: detailsBullets.length > 0 ? detailsBullets : (item.includes || product.includes || []),
                    tractorModel: tModel || tractorName,
                    price: totalPrice || (unitPrice * itemQty) || 0,
                    mrp: totalMrp ? String(totalMrp) : undefined,
                    strikePrice: totalMrp ? String(totalMrp) : undefined,
                    qty: itemQty,
                    image: img,
                  }}
                  statusText={gstAmount > 0 || totalWithGst > 0 ? "Part Item (Incl. GST)" : "Part Item"}
                  statusColor={theme.colors.DeepGreen}
                  statusBgColor={theme.colors.brandGreenFaint}
                  onPress={() => { }}
                  showButton={false}
                  containerStyle={styles.partCard}
                />
              );
            })}
          </View>
        )}
      </KeyboardWrapper>

      <View style={styles.footer}>
        <Button
          title="Job Completed"
          onPress={() => {
            if (bookingId) {
              navigation.navigate('JobVerification', { bookingId });
            }
          }}
        />
      </View>
    </ScreenWrapper>
  );
};

export default JobCompletion;
