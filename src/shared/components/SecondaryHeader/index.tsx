import React from 'react';
import { StyleSheet } from 'react-native';
import { useTheme } from '@theme';
import Text from '../Text';
import View from '../View';
import TouchableOpacity from '../TouchableOpacity';
import { ChevronBackwardIcon } from '@icons';
import { styles } from './styles';

interface SecondaryHeaderProps {
  title: string;
  onBack?: () => void;
  backgroundColor?: string;
  titleColor?: string;
  backIconColor?: string;
  renderRight?: () => React.ReactNode;
  rightIcon?: React.ReactNode;
}

const SecondaryHeader: React.FC<SecondaryHeaderProps> = ({
  title,
  onBack,
  backgroundColor,
  titleColor,
  backIconColor,
  renderRight,
  rightIcon,
}) => {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, backgroundColor ? { backgroundColor } : undefined]}>
      <View style={styles.leftContainer}>
        {onBack && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={onBack}
            activeOpacity={0.7}
          >
            <ChevronBackwardIcon size={24} color={backIconColor || titleColor || theme.colors.black} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.titleContainer}>
        <Text
          variant="semiBold"
          size={16}
          style={[styles.titleText, titleColor ? { color: titleColor } : undefined]}
        >
          {title}
        </Text>
      </View>

      <View style={styles.rightContainer}>
        {rightIcon ? rightIcon : renderRight && renderRight()}
      </View>
    </View>
  );
};



export default SecondaryHeader;

