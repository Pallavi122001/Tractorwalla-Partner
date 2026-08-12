import React from 'react';
import { ViewStyle, StyleProp, TouchableOpacity } from 'react-native';
import { View, Text } from '@components';
import { useTheme } from '@theme';
import { UploadIcon, DeleteIcon } from '@assets/icons';
import { createStyles } from './styles';

interface DocumentUploadBoxProps {
  label: string;
  description?: string;
  onUpload: () => void;
  style?: StyleProp<ViewStyle>;
  isUploaded?: boolean;
  leftIcon?: React.ReactNode;
  required?: boolean;
  onClear?: () => void;
}

const DocumentUploadBox: React.FC<DocumentUploadBoxProps> = ({
  label,
  description,
  onUpload,
  style,
  isUploaded,
  leftIcon,
  required = false,
  onClear,
}) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  const renderContent = () => (
    <>
      <View style={styles.leftContent}>
        <View style={styles.iconContainer}>
          {leftIcon}
        </View>
        <View style={styles.textSection}>
          <Text variant="medium" size={12}>
            {label}
            {required && <Text color={theme.colors.error}>*</Text>}
          </Text>
          {description && <Text color={theme.colors.gray500} size={10}>{description}</Text>}
        </View>
      </View>

      {isUploaded ? (
        <View style={styles.rightActions}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={[styles.uploadButton, styles.uploadedButton]}
            onPress={onUpload}
          >
            <UploadIcon
              size={14}
              color={theme.colors.white}
              style={styles.uploadIcon}
            />
            <Text
              variant="medium"
              size={11}
              color={theme.colors.white}
            >
              Uploaded
            </Text>
          </TouchableOpacity>
          {onClear && (
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.clearButton}
              onPress={onClear}
            >
              <DeleteIcon size={16} color={theme.colors.brandRed || '#dc3545'} />
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <View style={styles.uploadButton}>
          <UploadIcon
            size={14}
            color={theme.colors.black}
            style={styles.uploadIcon}
          />
          <Text
            variant="medium"
            size={11}
            color={theme.colors.black}
          >
            Upload
          </Text>
        </View>
      )}
    </>
  );

  if (isUploaded) {
    return (
      <View style={[styles.container, style]}>
        {renderContent()}
      </View>
    );
  }

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      style={[styles.container, style]}
      onPress={onUpload}
    >
      {renderContent()}
    </TouchableOpacity>
  );
};

export default DocumentUploadBox;
