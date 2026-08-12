import React from 'react';
import { Modal } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@theme';
import View from '../View';
import Text from '../Text';
import Button from '../Button';
import TouchableOpacity from '../TouchableOpacity';
import { CloseIcon, WarningIcon, SucessIcon } from '@assets/icons';
import { createStyles } from './styles';

export interface ConfirmationModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'accept' | 'reject' | 'warning' | 'info';
  isLoading?: boolean;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  visible,
  onClose,
  onConfirm,
  title,
  description,
  confirmText,
  cancelText,
  type = 'accept',
  isLoading = false,
}) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const styles = createStyles(theme, type);

  const isReject = type === 'reject';
  const isAccept = type === 'accept';

  const defaultConfirmText = isReject
    ? t('common.reject', 'Reject')
    : isAccept
    ? t('common.accept', 'Accept')
    : t('common.confirm', 'Confirm');

  const defaultCancelText = t('common.cancel', 'Cancel');

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity style={styles.card} activeOpacity={1} onPress={() => {}}>
          {/* Top Icon Badge */}
          <View style={styles.iconBadge}>
            {isAccept ? (
              <SucessIcon size={32} color={theme.colors.DeepGreen || '#137333'} />
            ) : isReject ? (
              <CloseIcon size={24} color={theme.colors.errorRed || theme.colors.error || '#D32F2F'} />
            ) : (
              <WarningIcon size={28} color={theme.colors.warningYellow || '#F57C00'} />
            )}
          </View>

          {/* Title */}
          <Text variant="semiBold" size={18} color={theme.colors.textPrimary} style={styles.title}>
            {title}
          </Text>

          {/* Description */}
          {!!description && (
            <Text variant="regular" size={14} color={theme.colors.gray500} style={styles.description}>
              {description}
            </Text>
          )}

          {/* Actions (Cancel / Confirm side by side) */}
          <View style={styles.actionsRow}>
            <Button
              title={cancelText || defaultCancelText}
              variant="outline"
              onPress={onClose}
              disabled={isLoading}
              style={styles.cancelBtn}
              textStyle={{ color: theme.colors.gray600 }}
            />
            <Button
              title={confirmText || defaultConfirmText}
              onPress={onConfirm}
              loading={isLoading}
              disabled={isLoading}
              style={styles.confirmBtn}
              backgroundColor={
                isReject
                  ? (theme.colors.errorRed || theme.colors.error || '#D32F2F')
                  : (theme.colors.DeepGreen || '#137333')
              }
            />
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

export default ConfirmationModal;
