import React, { useState, useMemo } from 'react';
import { KeyboardAvoidingView, Platform, Linking, TouchableOpacity as RNTouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@theme';
import {
  Text,
  Button,
  Input,
  Dropdown,
  SecondaryHeader,
  ScreenWrapper,
  View,
  ScrollView,
  ImagePicker,
} from '@components';
import { createStyles } from './styles';
import { useReportEngineerIssue, useReportSupplierIssue, useContactSettings } from '@hooks';
import { useSnackbarStore } from '@store/useSnackbarStore';
import { getErrorMessage, getSuccessMessage } from '@utils/error';
import { useAuthStore } from '@store/useAuthStore';

const ReportIssue = ({ navigation }: any) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);
  const showSnackbar = useSnackbarStore(state => state.showSnackbar);
  const { data: contactData } = useContactSettings();
  const supportEmail = contactData?.contact?.email;
  const supportPhone = contactData?.contact?.phone;

  const user = useAuthStore(state => state.user);
  const isSupplier = user?.role === 'supplier';

  const { mutate: reportEngineerIssue, isPending: isEngineerPending } = useReportEngineerIssue();
  const { mutate: reportSupplierIssue, isPending: isSupplierPending } = useReportSupplierIssue();

  const isPending = isSupplier ? isSupplierPending : isEngineerPending;

  const ISSUE_OPTIONS = useMemo(() => [
    { label: t('main.profile.report.options.report_issue'), value: 'report_issue' },
    // { label: t('main.profile.report.options.general_inquiry'), value: 'general_inquiry' },
    { label: t('main.profile.report.options.report_incident'), value: 'report_incident' },
    // { label: t('main.profile.report.options.report_mechanic'), value: 'report_mechanic' },
  ], [t]);

  const [issueType, setIssueType] = useState('report_issue');
  const [message, setMessage] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);

  const handleSubmit = () => {
    const formData = new FormData();
    formData.append('category', issueType);
    formData.append('message', message.trim());

    if (photos && photos.length > 0) {
      photos.forEach((photoUri, index) => {
        const filename = photoUri.split('/').pop() || `photo_${index}.jpg`;
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';

        formData.append('photos', {
          uri: Platform.OS === 'ios' ? photoUri.replace('file://', '') : photoUri,
          name: filename,
          type: type,
        } as any);
      });
    }

    const mutateFn = isSupplier ? reportSupplierIssue : reportEngineerIssue;

    mutateFn(formData, {
      onSuccess: (response: any) => {
        showSnackbar({
          type: 'success',
          title: 'Success',
          description: getSuccessMessage(response, 'Issue reported successfully'),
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
          title={t('main.profile.report.title')}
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
            <View style={styles.formContainer}>
              <View style={{ zIndex: 10 }}>
                <Text variant="medium" size={14} color={theme.colors.gray900} style={{ marginBottom: 4 }}>
                  {t('main.profile.report.helpText')}
                </Text>
                <Dropdown
                  options={ISSUE_OPTIONS}
                  selectedValue={issueType}
                  onSelect={(opt) => setIssueType(opt.value)}
                  placeholder={t('main.profile.report.selectIssue')}
                  buttonStyle={styles.dropdownButton}
                />
              </View>

              <View style={{ zIndex: 1 }}>
                <Input
                  label={t('main.profile.report.message')}
                  placeholder={t('main.profile.report.placeholder')}
                  value={message}
                  onChangeText={setMessage}
                  maxLength={500}
                  validationType="text-with-punctuation"
                  multiline
                  required
                  showCharCount={true}
                  style={{ minHeight: 150, textAlignVertical: 'top' }}
                />
              </View>

              <View style={[styles.photoSection, { zIndex: 1 }]}>
                <ImagePicker
                  photos={photos}
                  onPhotosChange={setPhotos}
                  label={t('main.profile.report.addPhoto')}
                  maxPhotos={3}
                />
              </View>
            </View>
          </ScrollView>

          <View style={styles.bottomContainer}>
            {(supportEmail || supportPhone) ? (
              <View style={styles.supportContainer}>
                <Text style={styles.supportText}>{t('main.profile.report.needHelp')}</Text>
                <Text style={styles.supportText}>{t('main.profile.report.urgentHelp')}</Text>
                {supportEmail ? (
                  <RNTouchableOpacity 
                    style={styles.supportEmailContainer}
                    onPress={() => Linking.openURL(`mailto:${supportEmail}`)}
                  >
                    <Text style={styles.supportEmailText}>{supportEmail}</Text>
                  </RNTouchableOpacity>
                ) : null}
                {supportPhone ? (
                  <RNTouchableOpacity 
                    style={[styles.supportEmailContainer, { marginTop: 6 }]}
                    onPress={() => Linking.openURL(`tel:${supportPhone}`)}
                  >
                    <Text style={styles.supportEmailText}>{supportPhone}</Text>
                  </RNTouchableOpacity>
                ) : null}
              </View>
            ) : null}

            <Button
              title={isPending ? t('common.submitting', 'Submitting...') : t('common.submit')}
              onPress={handleSubmit}
              disabled={!message.trim() || isPending}
              loading={isPending}
            />
          </View>
        </KeyboardAvoidingView>
      </View>
    </ScreenWrapper>
  );
};

export default ReportIssue;
