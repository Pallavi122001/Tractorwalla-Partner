import React from 'react';
import { Modal, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@theme';
import { View, Text, Button } from '@components';
import { DeleteIcon } from '@assets/icons';
import { createStyles } from './styles';

interface DeleteAccountModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
  description?: string;
}

const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({
  visible,
  onClose,
  onConfirm,
  isLoading,
  description,
}) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const styles = createStyles(theme);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity style={styles.content} activeOpacity={1} onPress={() => { }}>

          <View style={styles.iconCircle}>
            <DeleteIcon size={30} color={theme.colors.error} />
          </View>

          <Text variant="semiBold" size={18} color={theme.colors.textPrimary} style={styles.title}>
            {t('main.profile.updateProfile.areYouSure') || 'Are you sure?'}
          </Text>

          <Text variant="regular" size={14} color={theme.colors.textMuted} style={styles.description}>
            {description || t('main.profile.updateProfile.deleteDesc') || 'This action is permanent and will remove all your data.'}
          </Text>

          <View style={styles.actions}>
            <Button
              title={isLoading ? t('common.deleting', 'Deleting...') : (t('main.profile.updateProfile.confirmDelete') || 'Confirm Delete')}
              onPress={onConfirm}
              loading={isLoading}
              backgroundColor={theme.colors.error}
            />
            <Button
              title={t('common.cancel') || 'Cancel'}
              onPress={onClose}
              disabled={isLoading}
              backgroundColor={theme.colors.gray100 || '#F3F4F6'}
              textStyle={{ color: theme.colors.textPrimary }}
            />
          </View>

        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

export default DeleteAccountModal;
