import React from 'react';
import {
  View,
  Text,
  Button,
  ScreenWrapper,
  SecondaryHeader,
  TouchableOpacity,
  Image,
} from '@components';
import { useTheme } from '@theme';
import { LoginImage } from '@assets/images';
import { createStyles } from './styles';

const PartsRequirementScreen = ({ navigation, route }: any) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const bookingId = route.params?.bookingId;

  const handleSkip = () => {
    navigation.navigate('JobCompletion', { bookingId, hasParts: false });
  };

  return (
    <ScreenWrapper>
      <SecondaryHeader
        title="Parts Requirement"
        onBack={() => navigation.goBack()}
      />

      <View style={styles.content}>
        <View style={styles.headerTextRow}>
          <Text variant="medium" size={14} color={theme.colors.gray800}>Add Required Parts</Text>
        </View>

        <View style={styles.illustrationBox}>
          <LoginImage width={250} height={200} />
        </View>

        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('InventoryStore', {
            bookingId,
            vehicleBrandId: route.params?.vehicleBrandId || route.params?.brandId,
            vehicleModelId: route.params?.vehicleModelId || route.params?.brandModelId,
          })}
        >
          <Text variant="medium" size={13} color={theme.colors.AzureBlue}>
            + Go To Inventory
          </Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Button
            title="Skip"
            variant="outline"
            onPress={handleSkip}
            style={styles.skipBtn}
            textStyle={{ color: theme.colors.darkGray }}
          />
        </View>
      </View>
    </ScreenWrapper>
  );
};

export default PartsRequirementScreen;
