import React from 'react';
import { View, StyleProp, ViewStyle, Dimensions, TouchableOpacity } from 'react-native';
import Text from '../Text';
import { useTheme } from '@theme';
import { styles } from './styles';

const { height } = Dimensions.get('window');

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  containerStyle?: StyleProp<ViewStyle>;
  isFullScreen?: boolean;
  isCompact?: boolean;
  actionLabel?: string;
  onAction?: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  subtitle,
  containerStyle,
  isFullScreen = false,
  isCompact = false,
  actionLabel,
  onAction,
}) => {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        isCompact && { padding: 16, minHeight: undefined, gap: 6 },
        isFullScreen && { minHeight: height * 0.5 },
        containerStyle,
      ]}
    >
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text
        variant="medium"
        size={isCompact ? 13 : 15}
        color={theme.colors.gray700}
        style={styles.title}
        align="center"
      >
        {title}
      </Text>
      {subtitle && (
        <Text
          size={isCompact ? 11 : 12}
          color={theme.colors.gray500}
          style={styles.subtitle}
          align="center"
        >
          {subtitle}
        </Text>
      )}

      {actionLabel && onAction && (
        <TouchableOpacity
          style={{
            marginTop: 12,
            backgroundColor: theme.colors.brandGreen || '#105D38',
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 8,
          }}
          onPress={onAction}
        >
          <Text size={12} variant="semiBold" color={theme.colors.white}>
            {actionLabel}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default EmptyState;
