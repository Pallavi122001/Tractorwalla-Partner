import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@theme';
import {
  Text,
  Button,
  SecondaryHeader,
  ScreenWrapper,
  View,
  ScrollView,
  Input,
} from '@components';
import { createStyles } from './styles';
import { useSendEngineerFeedback, useSendSupplierFeedback } from '@hooks';
import { useSnackbarStore } from '@store/useSnackbarStore';
import { getErrorMessage, getSuccessMessage } from '@utils/error';
import { useAuthStore } from '@store/useAuthStore';

const SendFeedback = ({ navigation }: any) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);
  const showSnackbar = useSnackbarStore(state => state.showSnackbar);

  const user = useAuthStore(state => state.user);
  const isSupplier = user?.role === 'supplier';

  const [feedback, setFeedback] = useState('');
  const { mutate: sendEngineerFeedback, isPending: isEngineerPending } = useSendEngineerFeedback();
  const { mutate: sendSupplierFeedback, isPending: isSupplierPending } = useSendSupplierFeedback();

  const sendFeedback = isSupplier ? sendSupplierFeedback : sendEngineerFeedback;
  const isPending = isSupplier ? isSupplierPending : isEngineerPending;

  const handleSubmit = () => {
    sendFeedback({ message: feedback.trim() }, {
      onSuccess: (response: any) => {
        showSnackbar({
          type: 'success',
          title: 'Success',
          description: getSuccessMessage(response, 'Feedback sent successfully'),
        });
        navigation.goBack();
      },
      onError: (error: any) => {
        showSnackbar({
          type: 'error',
          title: 'Error',
          description: getErrorMessage(error),
        });
      }
    });
  };

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <SecondaryHeader
          title={t('main.profile.feedback.title')}
          onBack={() => navigation.goBack()}
        />

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.description}>
              {t('main.profile.feedback.description')}
            </Text>

            <View style={{ zIndex: 1 }}>
              <Input
                placeholder={t('main.profile.feedback.placeholder')}
                placeholderTextColor={theme.colors.gray400}
                multiline
                value={feedback}
                onChangeText={setFeedback}
                maxLength={500}
                validationType="text-with-punctuation"
                showCharCount={true}
                style={{ minHeight: 150, textAlignVertical: 'top' }}
              />
            </View>
          </ScrollView>

          <View style={styles.bottomContainer}>
            <Button
              title={isPending ? t('common.submitting', 'Submitting...') : t('main.profile.feedback.button')}
              onPress={handleSubmit}
              disabled={!feedback.trim() || isPending}
              loading={isPending}
            />
          </View>
        </KeyboardAvoidingView>
      </View>
    </ScreenWrapper>
  );
};

export default SendFeedback;
