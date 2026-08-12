import React, { useRef, useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { useTheme } from '@theme';
import { styles } from './styles';

interface OTPInputProps {
  length?: number;
  onComplete: (otp: string) => void;
  onChange?: (otp: string) => void;
  error?: boolean;
  value?: string;
}

const OTPInput: React.FC<OTPInputProps> = ({ length = 6, onComplete, onChange, error, value }) => {
  const { theme } = useTheme();
  const [otp, setOtp] = useState(value || '');
  const [isFocused, setIsFocused] = useState(false);
  const [showCursor, setShowCursor] = useState(true);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (value !== undefined && value !== otp) {
      setOtp(value);
    }
  }, [value]);

  useEffect(() => {
    if (!isFocused) return;
    setShowCursor(true);
    const interval = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 550);
    return () => clearInterval(interval);
  }, [isFocused]);

  const handlePress = () => {
    inputRef.current?.focus();
  };

  const handleChangeText = (text: string) => {
    const cleanText = text.replace(/[^0-9]/g, '').slice(0, length);
    setOtp(cleanText);
    onChange?.(cleanText);
    if (cleanText.length === length) {
      onComplete(cleanText);
      Keyboard.dismiss();
    }
  };

  return (
    <TouchableWithoutFeedback onPress={handlePress}>
      <View style={styles.container}>
        <TextInput
          ref={inputRef}
          value={otp}
          onChangeText={handleChangeText}
          keyboardType="number-pad"
          maxLength={length}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={styles.hiddenInput}
          caretHidden
          selectionColor="transparent"
          cursorColor="transparent"
          selectTextOnFocus={false}
          contextMenuHidden={true}
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
        />
        {Array.from({ length }).map((_, index) => {
          const char = otp[index] || '';
          const isCurrentFocused =
            isFocused && (index === otp.length || (index === length - 1 && otp.length === length));

          return (
            <View
              key={index}
              style={[
                styles.inputBox,
                {
                  backgroundColor: theme.colors.white,
                  borderColor: error
                    ? theme.colors.error
                    : isCurrentFocused
                      ? theme.colors.DeepGreen
                      : char
                        ? theme.colors.DeepGreen
                        : theme.colors.gray300,
                },
              ]}
            >
              {isCurrentFocused && char === '' && showCursor ? (
                <View style={[styles.cursor, { backgroundColor: theme.colors.DeepGreen }]} />
              ) : (
                <Text
                  style={[
                    styles.inputText,
                    {
                      color: theme.colors.textPrimary,
                      fontFamily: theme.typography.fonts.poppinsRegular,
                    },
                  ]}
                >
                  {char}
                </Text>
              )}
            </View>
          );
        })}
      </View>
    </TouchableWithoutFeedback>
  );
};

export default OTPInput;
