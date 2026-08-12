import React from 'react';
import { styles } from './styles';
import {
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  ViewStyle,
  RefreshControl,
} from 'react-native';
import { useTheme } from '@theme';

interface KeyboardWrapperProps {
  children: React.ReactNode;
  style?: ViewStyle;
  contentContainerStyle?: ViewStyle;
  keyboardVerticalOffset?: number;
  scrollRef?: React.RefObject<ScrollView>;
  refreshControl?: React.ReactElement;
  refreshing?: boolean;
  onRefresh?: () => void;
}

const KeyboardWrapper: React.FC<KeyboardWrapperProps> = ({
  children,
  style,
  contentContainerStyle,
  keyboardVerticalOffset = 0,
  scrollRef,
  refreshControl,
  refreshing,
  onRefresh,
}) => {
  const { theme } = useTheme();

  const activeRefreshControl =
    refreshControl ||
    (onRefresh ? (
      <RefreshControl
        refreshing={!!refreshing}
        onRefresh={onRefresh}
        colors={[theme.colors.DeepGreen]}
        tintColor={theme.colors.DeepGreen}
      />
    ) : undefined);

  const content = (
    <ScrollView
      ref={scrollRef}
      contentContainerStyle={[
        styles.scrollContainer,
        contentContainerStyle,
      ]}
      bounces={true}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      removeClippedSubviews={false}
      refreshControl={activeRefreshControl}
    >
      {children}
    </ScrollView>
  );

  if (Platform.OS === 'ios') {
    return (
      <KeyboardAvoidingView
        behavior="padding"
        style={[styles.container, style]}
        keyboardVerticalOffset={keyboardVerticalOffset}
      >
        {content}
      </KeyboardAvoidingView>
    );
  }

  return content;
};



export default KeyboardWrapper;