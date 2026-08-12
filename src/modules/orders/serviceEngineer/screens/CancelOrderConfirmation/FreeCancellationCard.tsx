import React from 'react';
import { View, Text } from '@components';
import { SucessIcon } from '@assets/icons';
import { AppTheme } from '@theme';
import { StyleSheet } from 'react-native';
type Props = {
  count: number;
  wallet: any;
  theme: AppTheme;
};

const FreeCancellationCard: React.FC<Props> = ({ count, wallet, theme }) => {
  const styles = makeStyles(theme);
  return (
    <View style={styles.card}>
      <View style={styles.textContainer}>
        <View style={{ flexDirection: "row" }}>
          <SucessIcon size={20} color={theme.colors.DeepGreen || '#137333'} />
          <View style={{ marginLeft: 8 }}>
            <Text size={11} color={theme.colors.DeepGreen || '#137333'} style={styles.infoLine}>No penalty will be deducted for this cancellation.</Text>
            <Text size={11} color={theme.colors.DeepGreen || '#137333'} style={styles.infoLine}>(Free cancellations remaining: {Math.max(0, 2 - (count % 3))})</Text>
          </View>
        </View>
        <View style={styles.boxContainer}>
          <View style={styles.infoBox}>
            <Text style={styles.boxTitle}>Total orders</Text>
            <Text style={styles.boxValue}>{wallet?.totalOrders || wallet.totalJobsCompleted}</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.boxTitle}>Wallet balance</Text>
            <Text style={styles.boxValue}>₹{wallet?.walletBalance}</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.boxTitle}>Rejected jobs</Text>
            <Text style={styles.boxValue}>{count}</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const makeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.successLight || '#E6F4EA',
      borderColor: theme.colors.successLight || '#E6F4EA',
      borderWidth: 1,
      borderRadius: 8,
      padding: 10,
      marginBottom: 12,
    },
    textContainer: {
      flex: 1,
      marginLeft: 8,
    },
    infoLine: {
      marginBottom: 4,
      lineHeight: 16,
      fontFamily: theme.fontfamily?.poppinsRegular,
    },
    boxContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 8,
    },
    infoBox: {
      flex: 1,
      backgroundColor: theme.colors.lightGreenSuccess || '#F5F5F5',
      borderColor: theme.colors.DeepGreen,
      borderWidth: 1,
      borderRadius: 8,
      padding: 8,
      alignItems: 'center',
      marginHorizontal: 4,
    },
    boxTitle: {
      fontSize: 9,
      color: theme.colors.DeepGreen,
      marginBottom: 2,
      fontFamily: theme.fontfamily?.poppinsMedium,
    },
    boxValue: {
      fontSize: 12,
      color: theme.colors.DeepGreen,
      fontFamily: theme.fontfamily?.poppinsBold,
    },

  });

export default FreeCancellationCard;
