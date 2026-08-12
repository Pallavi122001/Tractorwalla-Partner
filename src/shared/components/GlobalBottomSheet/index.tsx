import React, { useEffect, useRef } from 'react';
import {
  Modal,
  TouchableWithoutFeedback,
  View,
  Text,
  TouchableOpacity,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Pressable,
} from 'react-native';
import { useTheme, AppTheme } from '@theme';
import { CloseIcon } from '@assets/icons';
import { createStyles } from './styles';
const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export interface GlobalBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

const GlobalBottomSheet: React.FC<GlobalBottomSheetProps> = ({
  visible,
  onClose,
  title,
  children,
}) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [shouldRender, setShouldRender] = React.useState(visible);
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const handleShow = () => {
    slideAnim.setValue(SCREEN_HEIGHT);
    fadeAnim.setValue(0);
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const isKeyboardVisible = useRef(false);

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
      isKeyboardVisible.current = true;
    });
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
      isKeyboardVisible.current = false;
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const handleRequestClose = () => {
    if (isKeyboardVisible.current) {
      Keyboard.dismiss();
    } else {
      onClose();
    }
  };

  useEffect(() => {
    if (visible) {
      setShouldRender(true);
    } else {
      Keyboard.dismiss();
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: SCREEN_HEIGHT,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setShouldRender(false);
      });
    }
  }, [visible]);

  return (
    <Modal
      visible={shouldRender}
      transparent
      animationType="none"
      onRequestClose={handleRequestClose}
      onShow={handleShow}
      statusBarTranslucent={false}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardAvoidingView}
      >
        <View style={styles.overlay}>
          <TouchableWithoutFeedback onPress={() => {
            Keyboard.dismiss();
            onClose();
          }}>
            <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]} />
          </TouchableWithoutFeedback>

          <Animated.View
            style={[
              styles.container,
              {
                backgroundColor: theme.colors.white,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <Pressable onPress={() => { }}>
              <View style={{ width: '100%' }}>
                {title && (
                  <View style={[styles.header, { borderBottomColor: theme.colors.gray100 }]}>
                    <Text style={[styles.title, { color: theme.colors.textPrimary, fontFamily: theme.fontfamily.poppinsSemiBold }]}>
                      {title}
                    </Text>
                    <TouchableOpacity
                      style={styles.closeButton}
                      onPress={() => {
                        Keyboard.dismiss();
                        onClose();
                      }}
                      hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
                    >
                      <CloseIcon size={20} color={theme.colors.black} />
                    </TouchableOpacity>
                  </View>
                )}
                <View style={styles.content}>
                  {children}
                </View>
              </View>
            </Pressable>
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};



export default GlobalBottomSheet;
