import React from 'react';
import { ScrollView, Image } from 'react-native';
import { useTheme } from '@theme';
import {
  View,
  Text,
  ScreenWrapper,
  SecondaryHeader,
  ServiceCard,
  BillSummary,
  Loader,
  EmptyState,
} from '@components';
import { UserIcon, LocationIcon, StarIcon, TimeLineIcon, Tractor2Icon } from '@icons';
import { useTranslation } from 'react-i18next';
import { useEngineerJobHistoryDetail, useEngineerBookingParts } from '@hooks';
import { getAbsoluteUrl } from '@utils/urlHelper';
import { createStyles } from './detailStyles';

const JobHistoryDetail = ({ navigation, route }: any) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);

  const jobId = route.params?.jobId;
  const { data, isLoading } = useEngineerJobHistoryDetail(jobId, !!jobId);
  const { data: partsData, isLoading: isPartsLoading } = useEngineerBookingParts(jobId, !!jobId);

  const job = data?.job || data;
  const fetchedParts = partsData?.partRequest?.items || partsData?.items || partsData?.parts || job?.partRequest?.items || job?.items || (Array.isArray(partsData) ? partsData : []);

  const customerInfo = job ? {
    name: job.customer?.name || job.customerName || t('common.unknownCustomer', 'Unknown Customer'),
    id: `ID: ${job.bookingReference || job.displayId || jobId?.substring(Math.max(0, jobId.length - 6)).toUpperCase()}`,
    address: job.serviceLocation?.address || (typeof job.serviceLocation === 'string' ? job.serviceLocation : null) || job.serviceLocationSummary || job.address || t('common.addressNotProvided', 'Address not provided'),
    image: job.customer?.profilePhotoUrl || job.customerProfilePhotoUrl || job.customer?.image || job.customerImage,
  } : null;

  const vehicleModel = (job?.vehicle?.brandName && job?.vehicle?.modelName)
    ? (job.vehicle.modelName.includes(job.vehicle.brandName) ? job.vehicle.modelName : `${job.vehicle.brandName} ${job.vehicle.modelName}`)
    : job?.vehicle?.modelName || job?.vehicle?.name || job?.vehicleName || job?.tractorModel || t('common.modelNa', 'Model N/A');

  const rawServiceMrp = job?.service?.mrp ||
    job?.servicePackage?.mrp ||
    job?.servicePackageMrp ||
    job?.pricing?.mrp ||
    job?.pricing?.originalPrice ||
    job?.pricing?.packageMrp ||
    job?.mrp ||
    job?.strikePrice ||
    job?.originalPrice ||
    job?.service?.strikePrice ||
    job?.service?.originalPrice ||
    job?.packageMrp ||
    job?.servicePackage?.originalPrice ||
    undefined;

  const servicePrice = job?.pricing?.itemTotal || job?.service?.price || job?.price || 0;

  const serviceData = job ? {
    title: job.serviceTitle || job.service?.title || t('common.basicService', 'Basic Service'),
    includes: job.includes || job.service?.includes || [],
    bullets: job.includes || job.service?.includes || job.service?.bullets || job.bullets || job.serviceBullets || [],
    description: job.issueDescription || job.description || job.service?.description || undefined,
    rating: job.service?.rating,
    price: servicePrice,
    mrp: rawServiceMrp ? String(rawServiceMrp) : undefined,
    strikePrice: rawServiceMrp ? String(rawServiceMrp) : undefined,
    tractorModel: vehicleModel,
    brandLogoUrl: job.vehicle?.brandLogoUrl || job.brandLogoUrl || job.vehicle?.brandLogo,
    image: getAbsoluteUrl(job.serviceImageUrl || job.service?.imageUrl || job.service?.image || job.serviceImage),
  } : null;

  const inventoryData = (fetchedParts && fetchedParts.length > 0) ? {
    shopName: job?.inventory?.shopName || partsData?.partRequest?.supplierName || job?.partRequest?.supplierName || fetchedParts[0]?.supplierName || '',
    distance: job?.inventory?.distance || '',
    rating: job?.inventory?.rating || fetchedParts[0]?.rating || null,
    parts: fetchedParts.map((part: any) => {
      const partQty = part.quantity || part.qty || 1;
      const basePrice = part.itemTotal || part.subtotal || part.price || (part.totalWithGST ? Math.max(0, part.totalWithGST - (part.gstAmount || 0)) : 0);
      const rawMrp = part.mrp || part.strikePrice || part.product?.mrp || part.productId?.mrp;
      const calculatedMrp = rawMrp ? (typeof rawMrp === 'number' ? rawMrp * partQty : Number(String(rawMrp).replace(/[^0-9.]/g, '')) * partQty) : undefined;
      const finalMrpStr = calculatedMrp ? String(calculatedMrp) : (rawMrp ? String(rawMrp) : undefined);

      const gstRate = part.gstRate || partsData?.partRequest?.gstRate || job?.partRequest?.gstRate || 18;
      const gstAmount = part.gstAmount ? part.gstAmount * partQty : (part.totalWithGST && basePrice ? (part.totalWithGST - basePrice) : 0);

      const bullets: string[] = [];
      if (part.description && typeof part.description === 'string' && part.description.trim()) {
        bullets.push(part.description.trim());
      }
      if (gstAmount > 0) {
        bullets.push(`GST (${gstRate}%): +₹${gstAmount}`);
      } else if (gstRate > 0) {
        bullets.push(`GST (${gstRate}%): Included`);
      }

      return {
        title: part.partName || part.title || part.name,
        rating: part.rating || undefined,
        price: basePrice,
        mrp: finalMrpStr,
        strikePrice: finalMrpStr,
        qty: partQty,
        bullets,
        image: getAbsoluteUrl(part.productImage || part.partImage || part.image),
        tractorModel: part.brandName ? `${part.brandName} ${part.tractorModel || ''}`.trim() : (part.tractorModel || vehicleModel),
        brandLogoUrl: part.brandLogoUrl || part.brandLogo || job?.vehicle?.brandLogoUrl || job?.brandLogoUrl,
        gstAmount,
      };
    })
  } : job?.inventory && job.inventory.parts && job.inventory.parts.length > 0 ? {
    shopName: job.inventory.shopName || '',
    distance: job.inventory.distance || '',
    rating: job.inventory.rating || null,
    parts: (job.inventory.parts || []).map((part: any) => ({
      ...part,
      tractorModel: part.tractorModel || vehicleModel,
      brandLogoUrl: part.brandLogoUrl || job?.vehicle?.brandLogoUrl || job?.brandLogoUrl,
      image: getAbsoluteUrl(part.image),
    }))
  } : null;

  const hasInventoryParts = Boolean(inventoryData && inventoryData.parts && inventoryData.parts.length > 0);

  const servicePackagePrice = job?.pricing?.itemTotal || serviceData?.price || 0;

  const partSubtotal = hasInventoryParts
    ? (partsData?.partRequest?.subtotal || job?.partRequest?.subtotal || inventoryData?.parts?.reduce((acc: number, p: any) => acc + ((p.price || 0)), 0) || 0)
    : 0;

  const partTotalGST = hasInventoryParts
    ? (partsData?.partRequest?.totalGST || job?.partRequest?.totalGST || inventoryData?.parts?.reduce((acc: number, p: any) => acc + (p.gstAmount || 0), 0) || 0)
    : 0;

  const deliveryCharges = job?.deliveryCharges || 0;
  const discount = job?.pricing?.discountAmount || job?.discount || 0;

  const totalEstimate = servicePackagePrice + partSubtotal + partTotalGST + deliveryCharges - discount;

  const billSummaryData = {
    servicePackageTotal: servicePackagePrice,
    itemTotal: partSubtotal,
    totalGST: partTotalGST,
    deliveryCharges: deliveryCharges,
    discount: discount,
    couponCode: job?.couponCode || "",
    totalEstimate: totalEstimate,
  };

  if (isLoading || isPartsLoading) {
    return (
      <ScreenWrapper>
        <SecondaryHeader title={t('main.profile.jobHistoryHeader')} onBack={() => navigation.goBack()} />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Loader inline visible={true} message={t('common.loading', 'Loading details...')} />
        </View>
      </ScreenWrapper>
    );
  }

  if (!job) {
    return (
      <ScreenWrapper>
        <SecondaryHeader title={t('main.profile.jobHistoryHeader')} onBack={() => navigation.goBack()} />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <EmptyState
            icon={<TimeLineIcon size={64} color={theme.colors.gray300} />}
            title={t('main.profile.noJobHistory', 'No Job History Found')}
            subtitle={t('main.profile.noJobHistoryDesc', 'The job details could not be found.')}
          />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <SecondaryHeader title={t('main.profile.jobHistoryHeader')} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Customer Profile Section */}
        {customerInfo && (
          <View style={styles.profileSection}>
            <View style={[styles.profileImageContainer, customerInfo.image && { backgroundColor: 'transparent', padding: 0 }]}>
              {customerInfo.image ? (
                <Image source={{ uri: getAbsoluteUrl(customerInfo.image) }} style={{ width: 50, height: 50, borderRadius: 25 }} />
              ) : (
                <UserIcon size={40} color={theme.colors.gray400} />
              )}
            </View>
            <View style={styles.profileDetails}>
              <View style={styles.nameRow}>
                <Text variant="semiBold" size={16} color={theme.colors.textPrimary}>
                  {customerInfo.name}
                </Text>
                <Text size={12} color={theme.colors.gray500}>
                  {customerInfo.id}
                </Text>
              </View>
              <Text size={13} color={theme.colors.gray500} style={styles.addressText}>
                {customerInfo.address}
              </Text>
            </View>
          </View>
        )}

        {/* Book Service Section */}
        {serviceData && (
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <Tractor2Icon size={20} />
              <Text variant="semiBold" size={15} color={theme.colors.textPrimary}>
                {t('main.profile.bookService')}
              </Text>
            </View>
            <ServiceCard
              item={serviceData}
              onPress={() => { }}
              showButton={false}
            />
          </View>
        )}

        {/* Inventory Parts Section */}
        {inventoryData && (
          <View style={styles.sectionContainer}>
            <Text variant="semiBold" size={15} color={theme.colors.gray600} style={{ marginBottom: 12 }}>
              {t('main.profile.inventoryParts')}
            </Text>

            {!!(inventoryData.shopName || inventoryData.distance) && (
              <View style={styles.shopInfoCard}>
                {!!inventoryData.shopName && (
                  <View style={styles.shopHeaderRow}>
                    <Text variant="semiBold" size={15} color={theme.colors.textPrimary}>{inventoryData.shopName}</Text>
                    {inventoryData.rating ? (
                      <View style={styles.shopRating}>
                        <StarIcon size={14} color={theme.colors.GoldenYellow} />
                        <Text size={13} variant="medium" color={theme.colors.textPrimary}> {inventoryData.rating}</Text>
                      </View>
                    ) : null}
                  </View>
                )}
                {!!inventoryData.distance && (
                  <View style={styles.locationRow}>
                    <LocationIcon size={12} color={theme.colors.GoldenYellow} />
                    <Text size={12} color={theme.colors.gray500}> {inventoryData.distance}</Text>
                  </View>
                )}
              </View>
            )}

            {inventoryData.parts.map((part: any, index: number) => (
              <ServiceCard
                key={index}
                item={part}
                onPress={() => { }}
                showButton={false}
              />
            ))}
          </View>
        )}

        {/* Bill Summary Section */}
        <BillSummary
          servicePackageTotal={billSummaryData.servicePackageTotal}
          servicePackageLabel={t('main.profile.bookService', 'Book Service')}
          itemTotal={billSummaryData.itemTotal}
          itemLabel={t('main.profile.inventoryParts', 'Inventory Parts')}
          gstAmount={billSummaryData.totalGST}
          gstLabel={t('orderFlow.gstAmount', 'GST')}
          deliveryCharges={billSummaryData.deliveryCharges}
          discount={billSummaryData.discount}
          couponCode={billSummaryData.couponCode}
          totalEstimate={billSummaryData.totalEstimate}
          containerStyle={styles.billSummaryContainer}
        />

      </ScrollView>
    </ScreenWrapper>
  );
};

export default JobHistoryDetail;
