import React from 'react';
import { StyleSheet } from 'react-native';
import { useTheme } from '@theme';
import { AppLogoImage, LogoFaviconImage } from '@images';
import { Text, View, TouchableOpacity } from '@components';
import { createStyles } from './styles';

interface HeaderProps {
  onPressLogo?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onPressLogo }) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.logoContainer}
        onPress={onPressLogo}
        activeOpacity={0.7}
      >
        <LogoFaviconImage width={50} height={26} />

        <Text
          variant="bold"
          size={theme.typography.sizes.lg}
          style={styles.brandText}
        >
          TractorWalla
        </Text>
      </TouchableOpacity>
    </View>
  );
};



export default Header;