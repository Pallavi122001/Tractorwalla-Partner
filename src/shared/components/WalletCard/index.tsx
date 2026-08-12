import React from 'react';
import { ImageBackground, ViewStyle, TextStyle, ImageStyle } from 'react-native';
import { View, Text, TouchableOpacity } from '@components';
import { useTheme, useThemedStyles, AppTheme } from '@theme';
import { useTranslation } from 'react-i18next';
// @ts-ignore
import WalletBanner from '@images/WalletBanner.png';

interface WalletCardProps {
  balance: string | number;
  onWithdraw?: () => void;
  onViewStatement?: () => void;
  minWithdrawal?: string | number;
  showActions?: boolean;
}

const WalletCard: React.FC<WalletCardProps> = ({
  balance,
  onWithdraw,
  onViewStatement,
  minWithdrawal,
  showActions = true,
}) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  return (
    <ImageBackground
      source={WalletBanner}
      style={styles.card}
      imageStyle={styles.cardImage}
      resizeMode="cover"
    >
      <View style={styles.balanceHeader}>
        <View>
          <Text color={theme.colors.white} size={14} variant="medium">
            {t('main.wallet.availableBalance', 'Available Balance')}
          </Text>
          <Text color={theme.colors.white} size={22} variant="medium" style={styles.balanceText}>
            ₹{balance}
          </Text>
          {minWithdrawal && (
            <Text color={theme.colors.white} size={10} style={styles.minWithdrawalText}>
              {t('main.wallet.minWithdrawal', 'Minimum withdrawal')} ₹{minWithdrawal}
            </Text>
          )}
        </View>
        <View style={styles.updateInfo}>
          <Text color={theme.colors.white} size={10} style={styles.updateInfoText}>
            {t('main.wallet.lastUpdated', 'Last updated today')}
          </Text>
        </View>
      </View>

      {showActions && (
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={onWithdraw}>
            <Text color={theme.colors.textPrimary} size={12} variant="medium">
              {t('main.wallet.withdraw', 'Withdraw')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.statementBtn]} onPress={onViewStatement}>
            <Text color={theme.colors.white} size={12} variant="medium">
              {t('main.wallet.viewStatement', 'View Statement')}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </ImageBackground>
  );
};

const createStyles = (theme: AppTheme) => ({
  card: {
    backgroundColor: theme.colors.successDeep,
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginTop: 16,
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
    overflow: 'hidden' as const,
  } as const,
  cardImage: {
    borderRadius: 16,
  } as ImageStyle,
  balanceHeader: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'flex-start' as const,
  } as ViewStyle,
  balanceText: {
    marginTop: 4,
  } as TextStyle,
  minWithdrawalText: {
    marginTop: 4,
    opacity: 0.8,
  } as TextStyle,
  updateInfo: {
    paddingTop: 4,
  } as ViewStyle,
  updateInfoText: {
    opacity: 0.8,
  } as TextStyle,
  actionRow: {
    flexDirection: 'row' as const,
    gap: 12,
    marginTop: 20,
  } as ViewStyle,
  actionBtn: {
    flex: 1,
    backgroundColor: theme.colors.white,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  } as ViewStyle,
  statementBtn: {
    backgroundColor: theme.colors.white20,
    borderWidth: 1,
    borderColor: theme.colors.white30,
  } as ViewStyle,
});

export default WalletCard;

