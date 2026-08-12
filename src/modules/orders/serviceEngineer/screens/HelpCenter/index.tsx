import React from 'react';
import {
  View,
  Text,
  ScreenWrapper,
  SecondaryHeader,
  TouchableOpacity,
  ScrollView,
} from '@components';
import { useTheme, AppTheme } from '@theme';
import { ChevronArrowIcon } from '@assets/icons';
import { StyleSheet } from 'react-native';
import { createStyles } from './styles';

const HelpCenterScreen = ({ navigation, route }: any) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const { partId, partBookingReference, bookingId } = route.params || {};

  const reasons = [
    'Personal Emergency',
    'Bike Issue',
    'Met with an accident',
  ];

  const handleReasonSelect = (reason: string) => {
    // Navigate to cancel order confirmation flow
    navigation.navigate('CancelOrderConfirmation', { reason, partId, partBookingReference, bookingId, bookingReference: route.params?.bookingReference });
  };

  return (
    <ScreenWrapper>
      <SecondaryHeader
        title="Help Center"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="medium" size={14} style={styles.title}>Select Reason for Rejection</Text>

        {reasons.map((reason, index) => (
          <TouchableOpacity
            key={index}
            style={styles.reasonItem}
            onPress={() => handleReasonSelect(reason)}
          >
            <Text size={14} color={theme.colors.gray800}>{reason}</Text>
            <ChevronArrowIcon size={14} color={theme.colors.gray400} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </ScreenWrapper>
  );
};



export default HelpCenterScreen;
