import {
  View,
  StatusBar,
  ViewStyle,
  StatusBarStyle,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@theme';
import { styles } from './styles';

interface ScreenWrapperProps {
  children: React.ReactNode;
  style?: ViewStyle;
  statusBarColor?: string;
  barStyle?: StatusBarStyle;
  backgroundColor?: string;
  withBottomInset?: boolean;
}

const ScreenWrapper = ({
  children,
  style,
  statusBarColor,
  barStyle = 'dark-content',
  backgroundColor,
  withBottomInset = false,
}: ScreenWrapperProps) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const finalStatusBarColor = statusBarColor || theme.colors.background;
  const finalBackgroundColor = backgroundColor || theme.colors.background;

  return (
    <View style={[styles.container, { backgroundColor: finalBackgroundColor }]}>
      <View style={{ height: insets.top, backgroundColor: finalStatusBarColor }} />
      <StatusBar
        backgroundColor={finalStatusBarColor}
        barStyle={barStyle}
        translucent={Platform.OS === 'android'}
      />

      <View
        style={[
          styles.innerContainer,
          {
            paddingBottom: withBottomInset ? insets.bottom : 0,
            backgroundColor: finalBackgroundColor,
          },
          style,
        ]}
      >
        {children}
      </View>
    </View>
  );
};



export default ScreenWrapper;
