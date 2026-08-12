import React from 'react';
import View from '../View';
import Text from '../Text';
import TouchableOpacity from '../TouchableOpacity';
import { useTheme, AppTheme } from '@theme';
import { LocationIcon, DistanceArrowIcon } from '@assets/icons';
import { StyleSheet } from 'react-native';
import { createStyles } from './styles';

interface JobLocationCardProps {
  address: string;
  distance: string;
  onOpenMaps?: () => void;
}

const JobLocationCard: React.FC<JobLocationCardProps> = ({ address, distance, onOpenMaps }) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <LocationIcon size={16} color={theme.colors.GoldenYellow} />
        <Text variant="medium" size={14} style={styles.title}>Job Location</Text>
      </View>
      
      <Text size={13} color={theme.colors.gray700} style={styles.address}>
        {address}
      </Text>
      
      <View style={styles.footer}>
        {!!distance && (
          <Text size={13} color={theme.colors.textPrimary} variant="medium">
            Distance: <Text size={13} color={theme.colors.gray500}>{distance}</Text>
          </Text>
        )}
        <TouchableOpacity style={styles.mapsBtn} onPress={onOpenMaps}>
          <DistanceArrowIcon size={14} color={theme.colors.DeepGreen} />
          <Text size={12} color={theme.colors.DeepGreen} variant="medium" style={styles.mapsText}>
            Open in Maps
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};



export default JobLocationCard;
