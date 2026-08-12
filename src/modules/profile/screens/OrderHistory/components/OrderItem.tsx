import React from 'react';
import { Image } from 'react-native';
import { View, Text, TouchableOpacity } from '@components';
import { useTranslation } from 'react-i18next';
import { DistanceArrowIcon } from '@assets/icons';
import { AppTheme } from '@theme';
import { getAbsoluteUrl } from '@utils/urlHelper';
import { DummyUserImage } from '@assets/images';


import { formatFullDateTime } from '@utils';

interface OrderItemProps {
  item: any;
  theme: AppTheme;
  styles: any;
}

const OrderItem = ({ item, theme, styles }: OrderItemProps) => {
  const { t } = useTranslation();
  const completedDateText = formatFullDateTime(item.completedOn || item.createdAt) || item.completedOn || '';

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.userInfo}>
          <Image
            source={item.avatar ? { uri: getAbsoluteUrl(item.avatar) } : DummyUserImage}
            style={styles.avatar}
          />
          <View style={styles.userMeta}>
            <Text style={styles.userName} numberOfLines={1}>{item.userName}</Text>
            {!!item.distance && (
              <View style={styles.distanceBadge}>
                <DistanceArrowIcon size={10} color={theme.colors.gray600} />
                <Text style={styles.distanceText}>{item.distance}</Text>
              </View>
            )}
          </View>
        </View>
        <View style={[styles.statusBadge, { flexShrink: 0 }]}>
          <Text style={styles.statusText}>● {item.status}</Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 6 }}>
        {item.brandLogo ? (
          <Image
            source={{ uri: getAbsoluteUrl(item.brandLogo) }}
            style={{ width: 32, height: 18, resizeMode: 'contain' }}
          />
        ) : null}
        <Text style={styles.tractorLabel}>
          {t('orderHistory.tractorModel', 'Tractor Model:')} <Text style={{ fontFamily: theme.fontfamily.poppinsSemiBold }}>{item.tractorModel || t('common.modelNa', 'Model N/A')}</Text>
        </Text>
      </View>

      <View style={styles.partsContainer}>
        <Text style={styles.partsTitle}>{t('orderHistory.requestedParts', 'Requested Parts')}</Text>
        {item.parts && item.parts.length > 0 ? (
          item.parts.map((part: any, idx: number) => (
            <View key={idx} style={styles.partRow}>
              <Text style={styles.partName}>• {part.name} ({part.qty})</Text>
              <Text style={styles.partPrice}>₹{part.price}</Text>
            </View>
          ))
        ) : (
          <View style={styles.partRow}>
            <Text style={styles.partName}>• {item.itemsCount || 1} {t('orderHistory.partsRequestedCount', 'Part(s) Requested')}</Text>
          </View>
        )}
        <View style={styles.partsDivider} />
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>{t('orderHistory.totalEarned', 'Total Earned')}</Text>
          <Text style={styles.totalValue}>₹{item.totalAmount}</Text>
        </View>
      </View>

      <Text style={styles.timestamp}>
        {t('orderHistory.completedOn', 'Completed On:')} <Text style={{ color: theme.colors.AzureBlue }}>{completedDateText}</Text>
      </Text>
    </View>
  );
};


export default OrderItem;
