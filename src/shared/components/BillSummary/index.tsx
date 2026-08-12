import React from 'react';
import { ViewStyle } from 'react-native';
import { View, Text } from '@components';
import { useTheme, AppTheme } from '@theme';
import { useTranslation } from 'react-i18next';
import { BillIcon } from '@assets/icons';
import { createStyles } from './styles';

interface BillSummaryProps {
  itemTotal: number;
  servicePackageTotal?: number;
  deliveryCharges?: number;
  discount?: number;
  couponCode?: string;
  partialPayment?: number;
  gstAmount?: number;
  totalEstimate: number;
  containerStyle?: ViewStyle;
  itemLabel?: string;
  servicePackageLabel?: string;
  deliveryChargesLabel?: string;
  gstLabel?: string;
}

const BillSummary: React.FC<BillSummaryProps> = ({
  itemTotal,
  servicePackageTotal,
  deliveryCharges,
  discount,
  couponCode,
  partialPayment,
  gstAmount,
  totalEstimate,
  containerStyle,
  itemLabel,
  servicePackageLabel,
  deliveryChargesLabel,
  gstLabel,
}) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);

  return (
    <View style={[styles.card, containerStyle]}>
      <View style={styles.header}>
        <BillIcon size={20} color={theme.colors.textPrimary} />
        <Text variant="medium" size={15} style={styles.title}>
          {t('main.home.services.billSummary')}
        </Text>
      </View>

      <View style={styles.divider} />

      {servicePackageTotal !== undefined && servicePackageTotal > 0 && (
        <View style={styles.row}>
          <Text style={styles.label}>
            {servicePackageLabel || t('main.profile.bookService', 'Book Service')}
          </Text>
          <Text variant="medium" style={styles.value}>
            ₹{servicePackageTotal.toFixed(2)}
          </Text>
        </View>
      )}

      {itemTotal !== undefined && itemTotal > 0 && (
        <View style={styles.row}>
          <Text style={styles.label}>
            {itemLabel || t('main.bookings.invoice.itemTotal')}
          </Text>
          <Text variant="medium" style={styles.value}>
            ₹{itemTotal.toFixed(2)}
          </Text>
        </View>
      )}

      {gstAmount !== undefined && gstAmount > 0 && (
        <View style={styles.row}>
          <Text style={styles.label}>
            {gstLabel || t('orderFlow.gstAmount', 'GST')}
          </Text>
          <Text variant="medium" style={styles.value}>
            ₹{gstAmount.toFixed(2)}
          </Text>
        </View>
      )}

      {deliveryCharges !== undefined && deliveryCharges > 0 && (
        <View style={styles.row}>
          <Text style={styles.label}>
            {deliveryChargesLabel || t('main.profile.deliveryCharges')}
          </Text>
          <Text variant="medium" style={styles.value}>
            ₹{deliveryCharges.toFixed(2)}
          </Text>
        </View>
      )}

      {discount !== undefined && discount > 0 && (
        <View style={styles.row}>
          <Text variant="medium" color={theme.colors.primaryRed} style={styles.label}>
            {couponCode || t('common.discount')}
          </Text>
          <Text variant="semiBold" color={theme.colors.primaryRed} style={styles.value}>
            -₹{discount.toFixed(2)}
          </Text>
        </View>
      )}

      {partialPayment !== undefined && partialPayment > 0 && (
        <View style={styles.row}>
          <Text variant="medium" color={theme.colors.success} style={styles.label}>
            {t('main.home.services.partialPayment', 'Partial Payment')}
          </Text>
          <Text variant="semiBold" color={theme.colors.success} style={styles.value}>
            -₹{partialPayment.toFixed(2)}
          </Text>
        </View>
      )}

      <View style={[styles.row, { marginTop: 4 }]}>
        <Text size={12} color={theme.colors.gray500} style={styles.taxNote}>
          {t('main.bookings.invoice.taxNotice')}
        </Text>
        <Text size={12} color={theme.colors.gray500} style={styles.taxNote}>
          {t('common.included')}
        </Text>
      </View>

      <View style={styles.dividerDashed} />

      <View style={styles.totalRow}>
        <Text variant="medium" size={15} style={styles.totalLabel}>
          {t('main.bookings.invoice.totalEstimate')}
        </Text>
        <Text variant="semiBold" size={16} style={styles.totalValue}>
          ₹{totalEstimate.toFixed(2)}
        </Text>
      </View>
    </View>
  );
};

export default BillSummary;