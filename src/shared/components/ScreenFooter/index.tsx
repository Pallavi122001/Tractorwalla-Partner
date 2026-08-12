import React from 'react';
import { View, ViewStyle } from 'react-native';
import { useTheme } from '@theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { styles } from './styles';

interface ScreenFooterProps {
  children: React.ReactNode;
  containerStyle?: ViewStyle;
}

const ScreenFooter: React.FC<ScreenFooterProps> = ({ children, containerStyle }) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.footer,
        {
          backgroundColor: theme.colors.white,
          paddingBottom: 10,
          borderTopColor: theme.colors.gray100,
        },
        containerStyle,
      ]}
    >
      {children}
    </View>
  );
};



export default ScreenFooter;
