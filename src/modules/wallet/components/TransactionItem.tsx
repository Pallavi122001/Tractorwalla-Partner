import React from 'react';
import { View, Text, TouchableOpacity } from '@components';
import { useTheme, useThemedStyles } from '@theme';
import { useTranslation } from 'react-i18next';
import { formatFullDateTime } from '@utils';
import { createStyles } from './styles';

interface TransactionItemProps {
  id: string;
  date: string;
  fee: string | number;
  charges: string | number;
  net: string | number;
  title?: string;
  isSupplier: boolean;
  status?: string;
  type?: string;
}

const TransactionItem: React.FC<TransactionItemProps> = ({ id, date, fee, charges, net, title, isSupplier, status, type }) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = React.useState(false);

  const normalizedType = String(type || '').toLowerCase().trim();
  const isDebit =
    normalizedType === 'debit' ||
    normalizedType === 'penalty' ||
    normalizedType === 'deduction' ||
    normalizedType === 'payout' ||
    (typeof net === 'number' ? net < 0 : String(net).trim().startsWith('-'));

  const absoluteNet = typeof net === 'number' ? Math.abs(net) : String(net).replace('-', '').trim();
  const absoluteFee = typeof fee === 'number' ? Math.abs(fee) : String(fee).replace('-', '').trim();
  const netColor = isDebit
    ? (theme.colors.danger || theme.colors.brandRed || '#D92D20')
    : (theme.colors.successDeep || '#2E7D32');
  const netLabel = isDebit
    ? t('main.wallet.deduction', 'Deduction')
    : t('main.wallet.netEarnings', 'Net Earnings');

  const displayId = id.startsWith('ID:') ? id : `ID: ${id}`;
  const displayDate = formatFullDateTime(date) || date;


  const formatAmount = (amount?: string | number) => {
    if (amount === undefined || amount === null) return '';
    const num = Number(String(amount).replace(/,/g, ''));
    if (isNaN(num)) return String(amount);
    return num.toLocaleString('en-IN');
  };

  return (
    <View style={styles.transactionItem}>
      <View style={styles.txHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1, marginRight: 8 }}>
          <Text size={12} variant="medium" color={theme.colors.textPrimary} numberOfLines={1}>{displayId}</Text>
        </View>
        <Text size={12} color={theme.colors.gray500} style={{ flexShrink: 0 }}>{displayDate}</Text>

      </View>

      <View style={styles.txDetailRow}>
        <Text size={13} color={theme.colors.gray500}>
          {isDebit
            ? (normalizedType === 'penalty' ? t('main.wallet.penalty', 'Penalty') : t('main.wallet.payout', 'Payout / Debit'))
            : (isSupplier ? t('main.wallet.partsSupplied', 'Parts Supplied') : t('main.wallet.serviceEarnings', 'Service Earnings'))}
        </Text>
        <Text size={13} variant="medium" color={netColor}>
          {isDebit ? '-' : '+'}₹{formatAmount(absoluteFee)}
        </Text>
      </View>

      {charges !== undefined && Number(charges) > 0 && (
        <View style={styles.txDetailRow}>
          <Text size={13} color={theme.colors.gray500}>{t('main.wallet.deliveryCharges', 'Delivery charges')}</Text>
          <Text size={13} color={theme.colors.textPrimary}>₹{formatAmount(charges)}</Text>
        </View>
      )}

      <View style={isSupplier ? styles.dottedFooter : styles.txFooter}>
        <Text variant="medium" size={14} color={theme.colors.textPrimary}>{netLabel}</Text>
        <Text variant="medium" size={14} color={netColor}>{isDebit ? '-' : '+'}₹{formatAmount(absoluteNet)}</Text>
      </View>

      {title ? (
        <View style={{ borderTopWidth: 1, borderTopColor: theme.colors.gray100, borderStyle: 'solid', marginTop: 8, paddingTop: 8 }}>
          <TouchableOpacity
            onPress={() => setIsExpanded(!isExpanded)}
            style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
            activeOpacity={0.7}
          >
            <Text size={12} variant="medium" color={theme.colors.gray500}>
              {isExpanded ? t('common.hideDetails', 'Hide Details') : t('common.viewDetails', 'View Details')}
            </Text>
            <Text size={12} color={theme.colors.gray500}>
              {isExpanded ? '▲' : '▼'}
            </Text>
          </TouchableOpacity>

          {isExpanded && (
            <Text size={12} color={theme.colors.gray600} style={{ marginTop: 8, lineHeight: 18 }}>
              {title}
            </Text>
          )}
        </View>
      ) : null}
    </View>
  );
};

export default TransactionItem;


