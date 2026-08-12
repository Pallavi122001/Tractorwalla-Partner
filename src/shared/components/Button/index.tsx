import React from 'react';
import {
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  StyleProp,
  View,
} from 'react-native';
import { useTheme } from '@theme';
import Text from '../Text';
import TouchableOpacity from '../TouchableOpacity';
import { styles } from './styles';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  backgroundColor?: string;
  leftIcon?: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  textStyle,
  backgroundColor,
  leftIcon,
}) => {
  const { theme } = useTheme();

  const getBackgroundColor = () => {
    if (disabled) return theme.colors.gray300;
    if (backgroundColor) return backgroundColor;
    if (variant === 'secondary') return theme.colors.secondary;
    if (variant === 'outline') return 'transparent';
    return theme.colors.DeepGreen;
  };

  const getBorderColor = () => {
    if (disabled) return theme.colors.gray300;
    if (variant === 'outline') return theme.colors.primary;
    return 'transparent';
  };

  const getTextColor = () => {
    if (variant === 'outline') return theme.colors.primary;
    return theme.colors.white;
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: getBackgroundColor(),
          borderColor: getBorderColor(),
          borderWidth: variant === 'outline' ? 1 : 0,
          flexDirection: 'row',
          gap: 8,
        },
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      <>
        {leftIcon && !loading && <View style={styles.iconContainer}>{leftIcon}</View>}
        {loading && <ActivityIndicator color={theme.colors.white} />}
        <Text
          style={[
            styles.text,
            { color: getTextColor() },
            textStyle,
          ]}
        >
          {title}
        </Text>
      </>
    </TouchableOpacity>
  );
};



export default Button;