import { Image } from 'react-native';
import { ScreenWrapper, View, Text, SecondaryHeader, Button } from '@components';
import { useTheme, useThemedStyles } from '@theme';
import { useTranslation } from 'react-i18next';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@navigation/NavigationTypes';
import { createStyles } from './styles';
import { WithdrawSucessfulImage } from '@assets/images';

type Props = NativeStackScreenProps<RootStackParamList, 'WithdrawalSuccess'>;

const WithdrawalSuccessScreen = ({ route, navigation }: Props) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const { amount, transactionId, payoutId, method, date } = route.params;

  return (
    <ScreenWrapper>
      <SecondaryHeader
        title={t('main.wallet.payoutStatus.title', 'Payout Status')}
        onBack={() => navigation.navigate('Main', { screen: 'Wallet' })}
      />

      <View style={styles.container}>
        <View style={styles.iconContainer}>
          <Image
            source={WithdrawSucessfulImage}
            style={styles.successImage}
            resizeMode="contain"
          />
        </View>

        <Text variant="bold" size={16} color={theme.colors.greenSuccess} style={styles.title}>
          {t('main.wallet.success.title', 'Withdrawal Request Sent Successfully!')}
        </Text>

        <Text size={12} color={theme.colors.gray600} style={styles.description}>
          {t('main.wallet.success.description', 'Your Withdrawal request is under review. The amount will be credited to your bank account once approved.')}
        </Text>

        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text size={14} color={theme.colors.gray500}>{t('main.wallet.success.amount', 'Withdrawal Amount')}</Text>
            <Text variant="bold" size={14} color={theme.colors.greenSuccess}>₹{amount}</Text>
          </View>
          {transactionId ? (
            <View style={styles.detailRow}>
              <Text size={14} color={theme.colors.gray500}>{t('main.wallet.success.txId', 'Transaction ID')}</Text>
              <Text variant="medium" size={14} color={theme.colors.textPrimary}>{transactionId}</Text>
            </View>
          ) : null}
          {payoutId ? (
            <View style={styles.detailRow}>
              <Text size={14} color={theme.colors.gray500}>{t('main.wallet.success.payoutId', 'Request ID')}</Text>
              <Text variant="medium" size={14} color={theme.colors.textPrimary}>{payoutId}</Text>
            </View>
          ) : null}
          <View style={styles.detailRow}>
            <Text size={14} color={theme.colors.gray500}>{t('main.wallet.success.dateTime', 'Date & Time')}</Text>
            <Text variant="medium" size={14} color={theme.colors.textPrimary}>{date}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text size={14} color={theme.colors.gray500}>{t('main.wallet.success.to', 'To')}</Text>
            <Text variant="medium" size={14} color={theme.colors.textPrimary}>{method}</Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          title={t('common.backToWallet', 'Back to Wallet')}
          onPress={() => navigation.navigate('Main', { screen: 'Wallet' })}
        />
      </View>
    </ScreenWrapper>
  );
};

export default WithdrawalSuccessScreen;

