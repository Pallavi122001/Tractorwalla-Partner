import React, { memo, useState, useCallback, forwardRef } from 'react';
import {
  TextInput as RNTextInput,
  TextInputProps as RNTextInputProps,
  StyleProp,
  ViewStyle,
  TextStyle,
  Image,
} from 'react-native';
import { useTheme } from '@theme';
import { AppTheme } from '@theme';
import Text from '../Text';
import View from '../View';
import FastImage from 'react-native-fast-image';
import { InImage } from '@assets/images';
import { createStyles } from './styles';

export interface TextInputProps extends RNTextInputProps {
  label?: string;
  error?: string;
  wrapperStyle?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isMobile?: boolean;
  countryCode?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  hasBorder?: boolean;
  required?: boolean;
  labelStyle?: StyleProp<TextStyle>;
  validationType?: 'name' | 'email' | 'alphanumeric' | 'phone' | 'pincode' | 'otp' | 'text-with-punctuation';
  showCharCount?: boolean;
}


const TextInputComponent = forwardRef<RNTextInput, TextInputProps>(
  (
    {
      label,
      error,
      style,
      wrapperStyle,
      containerStyle,
      inputStyle,
      size = 'md',
      isMobile = false,
      countryCode = '+91',
      leftIcon,
      rightIcon,
      hasBorder = true,
      required = false,
      multiline,
      onFocus,
      onBlur,
      labelStyle,
      onChangeText,
      showCharCount,
      ...rest
    },
    ref,
  ) => {
    const { theme } = useTheme();

    const themedStyles = createStyles(theme);
    const [focused, setFocused] = useState(false);
    const [internalError, setInternalError] = useState<string | null>(null);

    const isMobileInput = isMobile || rest.validationType === 'phone';
    const effectiveMaxLength = isMobileInput ? undefined : rest.maxLength;
    const effectiveKeyboardType = isMobileInput ? 'phone-pad' : rest.keyboardType;
    const effectiveAutoComplete = isMobileInput ? 'tel' : rest.autoComplete;
    const effectiveTextContentType = isMobileInput ? 'telephoneNumber' : rest.textContentType;


    const handleChangeText = useCallback(
      (text: string) => {
        let filteredText = text;
        let localError: string | null = null;
        const vType = rest.validationType;

        if (isMobileInput) {
          const digitsOnly = text.replace(/[^0-9]/g, '');
          const hasInvalidChars = /[^0-9\+\-\(\)\s]/.test(text);
          if (hasInvalidChars) {
            localError = 'Only numbers are allowed';
          }
          filteredText = digitsOnly.length > 10 ? digitsOnly.slice(-10) : digitsOnly;
        } else if (vType === 'pincode' || vType === 'otp' || rest.keyboardType === 'number-pad') {
          filteredText = text.replace(/[^0-9]/g, '');
          if (text !== filteredText) localError = 'Only numbers are allowed';
        } else if (vType === 'name') {
          filteredText = text.replace(/[^a-zA-Z\u0900-\u097F\s]/g, '');
          // Remove leading spaces and consecutive spaces
          filteredText = filteredText.replace(/^\s+/, '').replace(/\s{2,}/g, ' ');
          if (text !== filteredText) localError = 'Only alphabets are allowed (no extra spaces)';
        } else if (vType === 'alphanumeric') {
          filteredText = text.replace(/[^a-zA-Z0-9\u0900-\u097F\s]/g, '');
          filteredText = filteredText.replace(/^\s+/, '').replace(/\s{2,}/g, ' ');
          if (text !== filteredText) localError = 'Only alphabets and numbers are allowed';
        } else if (vType === 'email' || rest.keyboardType === 'email-address') {
          // Allow only valid email characters
          filteredText = text.replace(/[^a-zA-Z0-9.@_\-+]/g, '');
          // Prevent multiple @
          if ((filteredText.match(/@/g) || []).length > 1) {
            filteredText = filteredText.replace(/@$/, '');
            localError = 'Only one @ is allowed';
          }
          // Prevent consecutive dots
          if (filteredText.includes('..')) {
            filteredText = filteredText.replace(/\.\./g, '.');
            localError = 'Consecutive dots are not allowed';
          }
          // Prevent leading dot
          if (filteredText.startsWith('.')) {
            filteredText = filteredText.replace(/^\./, '');
            localError = 'Cannot start with a dot';
          }
          // Prevent leading @
          if (filteredText.startsWith('@')) {
            filteredText = filteredText.replace(/^@/, '');
            localError = 'Cannot start with @';
          }
          // Prevent any additional characters after '.com'
          const comIndex = filteredText.toLowerCase().indexOf('.com');
          if (comIndex !== -1 && filteredText.length > comIndex + 4) {
            filteredText = filteredText.substring(0, comIndex + 4);
            localError = 'No characters allowed after .com';
          }
          if (text !== filteredText && !localError) localError = 'Invalid email character';
        } else if (vType === 'text-with-punctuation') {
          filteredText = text.replace(/[^\w\s.,?!\'"@&\-\u0900-\u097F]/gi, '');
          filteredText = filteredText.replace(/^\s+/, '');
          if (text !== filteredText) localError = 'Emojis and certain special characters are not allowed';
        }
        
        setInternalError(localError);

        if (localError) {
          setTimeout(() => setInternalError(null), 3000);
        }

        onChangeText?.(filteredText);
      },
      [isMobileInput, rest.keyboardType, rest.validationType, onChangeText],
    );

    const handleFocus = useCallback(
      (e: any) => {
        setFocused(true);
        onFocus?.(e);
      },
      [onFocus],
    );

    const handleBlur = useCallback(
      (e: any) => {
        setFocused(false);
        onBlur?.(e);
      },
      [onBlur],
    );

    const HEIGHT_MAP = {
      xs: 32,
      sm: 38,
      md: 44,
      lg: 50,
    };

    const isValidValue = (() => {
      if (isMobile || rest.keyboardType === 'phone-pad' || rest.keyboardType === 'number-pad') {
        return !!rest.value && rest.value.length >= 10;
      }
      return focused || !!rest.value;
    })();

    return (
      <View style={[themedStyles.wrapper, wrapperStyle]}>
        {label && (
          <Text variant="semiBold" size={13} style={[themedStyles.label, labelStyle]}>
            {label}
            {required && <Text style={{ color: theme.colors.error }}> *</Text>}
          </Text>
        )}

        <View
          style={[
            themedStyles.inputContainer,
            {
              height: multiline ? undefined : HEIGHT_MAP[size],
              minHeight: multiline ? 80 : undefined,
              backgroundColor: theme.colors.white,
              borderWidth: hasBorder ? (containerStyle as any)?.borderWidth ?? 1.5 : 0,
              borderColor: error
                ? theme.colors.error
                : isValidValue
                  ? (theme.colors.brandGreen || '#105D38')
                  : focused
                    ? theme.colors.brandGreen
                    : theme.colors.borderLight,
              alignItems: multiline ? 'flex-start' : 'center',
            },
            containerStyle,
          ]}
        >
          {leftIcon && <View style={themedStyles.leftIcon}>{leftIcon}</View>}

          {isMobile && (
            <View
              style={[
                themedStyles.countryCodeContainer,
                {
                  borderRightColor: error
                    ? theme.colors.error
                    : (isValidValue || focused)
                      ? (theme.colors.brandGreen || '#105D38')
                      : theme.colors.borderLight,
                }
              ]}
            >
              <FastImage
                source={InImage}
                style={themedStyles.flag}
                resizeMode={FastImage.resizeMode.cover}
              />
              <Text variant="medium" style={themedStyles.countryCodeText}>
                {countryCode}
              </Text>
            </View>
          )}

          <RNTextInput
            ref={ref}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholderTextColor={theme.colors.gray400}
            keyboardType={effectiveKeyboardType}
            autoComplete={effectiveAutoComplete}
            textContentType={effectiveTextContentType}
            {...rest}
            multiline={multiline}
            numberOfLines={multiline ? rest.numberOfLines : 1}
            style={[
              themedStyles.input,
              {
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.fonts.poppinsRegular,
                paddingTop: multiline ? 8 : 0,
                paddingBottom: multiline ? 8 : 0,
                textAlignVertical: multiline ? 'top' : 'center',
                height: '100%',
                includeFontPadding: false, // Fix Android vertical alignment
              },
              inputStyle,
              style,
            ]}
            onChangeText={handleChangeText}
            maxLength={effectiveMaxLength}
          />

          {rightIcon && <View style={themedStyles.rightIcon}>{rightIcon}</View>}
        </View>

        {(error || internalError) && (
          <Text size={12} color={theme.colors.error} style={themedStyles.errorText}>
            {error || internalError}
          </Text>
        )}

        {showCharCount && rest.maxLength && multiline && (
          <Text size={11} color={theme.colors.gray400} style={{ textAlign: 'right', marginTop: 4 }}>
            {String(rest.value || '').length}/{rest.maxLength}
          </Text>
        )}
      </View>
    );
  },
);

const TextInput = memo(TextInputComponent);



export default TextInput;