import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import View from '../View';
import Text from '../Text';
import TouchableOpacity from '../TouchableOpacity';
import { useTheme } from '@theme';
import { ChevronBackwardIcon } from '@assets/icons';
import { createStyles } from './styles';

interface ProfileOptionItemProps {
  icon: React.ReactNode;
  title: string;
  onPress: () => void;
  showChevron?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  showBorder?: boolean;
  iconBackgroundColor?: string;
  titleColor?: string;
}

const ProfileOptionItem = ({
  icon,
  title,
  onPress,
  showChevron = true,
  showBorder = true,
  iconBackgroundColor,
  titleColor,
}: ProfileOptionItemProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        style={styles.container}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <View style={styles.leftContainer}>
          <View style={[styles.iconContainer, iconBackgroundColor ? { backgroundColor: iconBackgroundColor } : undefined]}>
            {icon}
          </View>
          <Text variant="regular" size={14} color={titleColor || theme.colors.gray800}>
            {title}
          </Text>
        </View>
        {showChevron && (
          <View style={styles.chevronIcon}>
            <ChevronBackwardIcon size={24} color={theme.colors.gray500} style={{ transform: [{ rotate: '180deg' }] }} />
          </View>
        )}
      </TouchableOpacity>
      {showBorder && <View style={styles.bottomLine} />}
    </View>
  );
};

export default ProfileOptionItem;


