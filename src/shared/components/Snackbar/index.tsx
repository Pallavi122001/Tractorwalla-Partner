import React, { useCallback, useEffect } from 'react';
import { Dimensions, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSnackbarStore } from '@store/useSnackbarStore';
import { lightColors, darkColors } from '@theme/tokens/colors';
import { CheckIcon, CloseIcon, AboutinfoIcon } from '@icons';
import Text from '../Text';
import View from '../View';
import { styles } from './styles';

const { width } = Dimensions.get('window');

const SnackbarItem = ({
  item,
  onHide,
  isDark,
}: {
  item: any;
  onHide: () => void;
  isDark: boolean;
}) => {
  const insets = useSafeAreaInsets();
  const themeColors = isDark ? darkColors : lightColors;

  const topOffset = insets.top + (Platform.OS === 'ios' ? 20 : 30);

  const translateY = useSharedValue(-100);
  const opacity = useSharedValue(0);
  const isDismissing = useSharedValue(false);

  const dismiss = useCallback(() => {
    'worklet';
    if (isDismissing.value) return;
    isDismissing.value = true;
    translateY.value = withTiming(-100, { duration: 250 }, () => {
      scheduleOnRN(onHide);
    });

    opacity.value = withTiming(0, { duration: 200 });
  }, [isDismissing, onHide, opacity, translateY]);

  useEffect(() => {
    translateY.value = withSpring(0, {
      damping: 16,
      stiffness: 140,
      mass: 0.9,
    });
    opacity.value = withTiming(1, { duration: 300 });

    const notifDuration = item.duration || 3000;

    const timeout = setTimeout(() => {
      dismiss();
    }, notifDuration);

    const safetyTimeout = setTimeout(() => {
      onHide();
    }, notifDuration + 600);

    return () => {
      clearTimeout(timeout);
      clearTimeout(safetyTimeout);
    };
  }, [dismiss, item.duration, opacity, translateY, onHide]);

  const panGesture = Gesture.Pan()
    .onUpdate(event => {
      if (event.translationY < 0) {
        translateY.value = event.translationY;
      } else {
        // Resistance effect when swiping down
        translateY.value = event.translationY * 0.3;
      }
    })
    .onEnd(event => {
      if (event.translationY < -30 || event.velocityY < -400) {
        dismiss();
      } else {
        translateY.value = withSpring(0, {
          damping: 14,
          stiffness: 150,
        });
      }
    });

  const tapGesture = Gesture.Tap().onEnd(() => {
    dismiss();
  });

  const combinedGesture = Gesture.Race(panGesture, tapGesture);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
      opacity: opacity.value,
    };
  });

  const getBackgroundColor = () => {
    switch (item.type) {
      case 'success':
        return themeColors.success || '#4CAF50';
      case 'error':
        return themeColors.error || '#F44336';
      case 'warning':
        return themeColors.warningYellow || '#FF9800';
      case 'info':
      default:
        return themeColors.AzureBlue || '#2196F3';
    }
  };

  const getIcon = () => {
    switch (item.type) {
      case 'success':
        return <CheckIcon color={themeColors.white || '#FFF'} size={20} />;
      case 'error':
        return <CloseIcon color={themeColors.white || '#FFF'} size={15} />;
      case 'warning':
      case 'info':
      default:
        return <AboutinfoIcon color={themeColors.white || '#FFF'} size={20} />;
    }
  };

  return (
    <GestureDetector gesture={combinedGesture}>
      <Animated.View
        style={[
          styles.snackbarContainer,
          animatedStyle,
          {
            top: topOffset,
            backgroundColor: getBackgroundColor(),
            shadowColor: themeColors.shadow,
          },
        ]}
      >
        <View style={[styles.iconContainer, { backgroundColor: themeColors.white20 }]}>{getIcon()}</View>

        <View style={styles.textContainer}>
          <Text variant="semiBold" style={[styles.title, { color: themeColors.white }]}>
            {item.title}
          </Text>

          {item.description ? (
            <Text variant="regular" style={[styles.description, { color: themeColors.white90 }]}>
              {item.description}
            </Text>
          ) : null}
        </View>

      </Animated.View>
    </GestureDetector>
  );
};

const Snackbar = () => {
  const queue = useSnackbarStore(state => state.queue);
  const hideSnackbar = useSnackbarStore(state => state.hideSnackbar);
  // const { isDarkMode } = useTheme();

  if (queue.length === 0) return null;

  const currentItem = queue[0];

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <SnackbarItem
        key={currentItem.id}
        item={currentItem}
        onHide={() => hideSnackbar(currentItem.id)}
        isDark={false}
      />
    </View>
  );
};

export default Snackbar;


