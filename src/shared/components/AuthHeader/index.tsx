import React from 'react';
import { StyleSheet } from 'react-native';
import { useTheme } from '@theme';
import { AppLogoImage } from '@images';
import { Text, View, TouchableOpacity } from '@components';
import { ChevronBackwardIcon } from '@assets/icons';
import { createStyles } from './styles';

interface AuthHeaderProps {
  onBack?: () => void;
  title?: string;
}

const AuthHeader: React.FC<AuthHeaderProps> = ({ onBack, title }) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        {onBack && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={onBack}
            activeOpacity={0.7}
          >
            <ChevronBackwardIcon size={20} color={theme.colors.black} />
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.rightSection} />
    </View>
  );
};



export default AuthHeader;
