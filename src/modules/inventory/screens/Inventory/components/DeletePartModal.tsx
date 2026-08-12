import React from 'react';
import { Modal, Pressable } from 'react-native';
import { View, Text, TouchableOpacity, Button } from '@components';
import { DeleteIcon, CloseIcon } from '@assets/icons';
import { useTheme } from '@theme';
import { useTranslation } from 'react-i18next';
import { useThemedStyles } from '@theme/useThemedStyles';
import { createStyles } from './DeletePartModalStyles';

interface DeletePartModalProps {
  visible: boolean;
  onClose: () => void;
  onDelete: () => void;
}

const DeletePartModal = ({ visible, onClose, onDelete }: DeletePartModalProps) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  return (
    <Modal 
      visible={visible} 
      transparent 
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable style={styles.modalContainer}>
          <TouchableOpacity style={styles.modalClose} onPress={onClose}>
            <CloseIcon size={20} color={theme.colors.gray500} />
          </TouchableOpacity>

          <View style={styles.modalIconContainer}>
            <DeleteIcon size={30} color={theme.colors.gray700} />
          </View>

          <Text style={styles.modalTitle}>{t('main.inventory.deletePart.title')}</Text>
          <Text style={styles.modalMessage}>{t('main.inventory.deletePart.message')}</Text>

          <View style={styles.modalButtons}>
            <Button
              title={t('main.inventory.deletePart.cancel')}
              onPress={onClose}
              variant="outline"
              style={[styles.modalButton, { borderColor: theme.colors.gray300, width: 'auto' }]}
              textStyle={{ color: theme.colors.textPrimary }}
            />
            
            <Button
              title={t('main.inventory.deletePart.confirm')}
              onPress={onDelete}
              style={[styles.modalButton, { backgroundColor: theme.colors.error, borderColor: theme.colors.error, width: 'auto' }]}
              textStyle={{ color: theme.colors.white }}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default DeletePartModal;
