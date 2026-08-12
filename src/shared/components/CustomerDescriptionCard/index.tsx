import React from 'react';
import View from '../View';
import Text from '../Text';
import { useTheme, AppTheme } from '@theme';
import { UserIcon, UserStarIcon } from '@assets/icons';
import { StyleSheet } from 'react-native';
import { createStyles } from './styles';

interface CustomerDescriptionCardProps {
  description: string;
}

const CustomerDescriptionCard: React.FC<CustomerDescriptionCardProps> = ({ description }) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <UserStarIcon size={16} color={theme.colors.DeepGreen} />
        <Text variant="medium" size={14} style={styles.title}>Customer Description</Text>
      </View>

      <Text size={13} color={theme.colors.gray600} style={styles.description}>
        {description}
      </Text>
    </View>
  );
};



export default CustomerDescriptionCard;
