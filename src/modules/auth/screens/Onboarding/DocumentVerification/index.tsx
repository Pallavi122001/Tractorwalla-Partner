import React, { useState } from 'react';
import { PermissionsAndroid, Platform, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@theme';
import {
  View,
  Text,
  Button,
  ScreenWrapper,
  AuthHeader,
  GlobalBottomSheet,
  ScreenFooter,
  KeyboardWrapper,
} from '@components';
import {
  DocumentIcon,
  Document1Icon,
  CameraIcon,
  GalleryIcon
} from '@assets/icons';
import { launchCamera, launchImageLibrary, ImagePickerResponse } from 'react-native-image-picker';
import { useSnackbarStore } from '@store/useSnackbarStore';
import { getErrorMessage, getSuccessMessage } from '@utils/error';
import { validateImage } from '@utils/imageValidation';
import { useUploadEngineerDocuments } from '@hooks';
import StepIndicator from '../components/StepIndicator';
import DocumentUploadBox from '../components/DocumentUploadBox';
import { createStyles } from './styles';

const DocumentVerification = ({ navigation, route }: any) => {
  const { role } = route.params;
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);

  const [bottomSheetVisible, setBottomSheetVisible] = useState(false);
  const [activeUpload, setActiveUpload] = useState<string | null>(null);
  const [documents, setDocuments] = useState<Record<string, string | null>>({
    aadhar: null,
    driving_license: null,
    experience: null,
    qualification: null,
  });



  const handleUploadClick = (docType: string) => {
    setActiveUpload(docType);
    setBottomSheetVisible(true);
  };

  const handleImagePick = async (source: 'camera' | 'gallery') => {
    setBottomSheetVisible(false);

    // Give bottom sheet transition time to close fully before showing native dialogs
    setTimeout(async () => {
      if (source === 'camera' && Platform.OS === 'android') {
        try {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.CAMERA,
            {
              title: t('auth.permissions.cameraTitle', 'Camera Permission'),
              message: t('auth.permissions.cameraMessage', 'TractorWalla needs access to your camera to upload documents.'),
              buttonNeutral: t('common.askMeLater', 'Ask Me Later'),
              buttonNegative: t('common.cancel', 'Cancel'),
              buttonPositive: t('common.ok', 'OK'),
            },
          );
          if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
            console.log('Camera permission denied');
            return;
          }
        } catch (err) {
          console.warn(err);
          return;
        }
      }

      const options = {
        mediaType: 'photo' as const,
        quality: 0.8 as const,
        maxWidth: 1200,
        maxHeight: 1200,
        includeBase64: false,
      };

      try {
        const result: ImagePickerResponse = source === 'camera'
          ? await launchCamera(options)
          : await launchImageLibrary(options);

        if (result.assets && result.assets.length > 0 && activeUpload) {
          const asset = result.assets[0];
          if (validateImage(asset)) {
            const uri = asset.uri;
            setDocuments(prev => ({
              ...prev,
              [activeUpload]: uri || null,
            }));
          }
        }
      } catch (error) {
        console.error('ImagePicker Error:', error);
      }
    }, 300);
  };

  const showSnackbar = useSnackbarStore(state => state.showSnackbar);
  const uploadDocumentsMutation = useUploadEngineerDocuments();

  const handleContinue = () => {
    if (!documents.aadhar) {
      showSnackbar({
        type: 'error',
        title: 'Validation Error',
        description: 'Aadhar Card is required',
      });
      return;
    }
    if (!documents.driving_license) {
      showSnackbar({
        type: 'error',
        title: 'Validation Error',
        description: 'Driving License is required',
      });
      return;
    }

    const body = new FormData();
    const appendFile = (key: string, uri: string) => {
      const fileName = uri.split('/').pop() || `${key}.jpg`;
      const match = /\.(\w+)$/.exec(fileName);
      const type = match ? `image/${match[1]}` : 'image/jpeg';

      body.append(key, {
        uri: Platform.OS === 'ios' ? uri.replace('file://', '') : uri,
        name: fileName,
        type,
      } as any);
    };

    appendFile('aadharCard', documents.aadhar);
    appendFile('drivingLicense', documents.driving_license);
    if (documents.experience) {
      appendFile('experienceCertificate', documents.experience);
    }
    if (documents.qualification) {
      appendFile('qualificationCertificate', documents.qualification);
    }

    uploadDocumentsMutation.mutate(body, {
      onSuccess: (data: any) => {
        showSnackbar({
          type: 'success',
          title: 'Success',
          description: getSuccessMessage(data, 'Documents uploaded successfully'),
        });
        navigation.navigate('ServiceLocation', { role });
      },
      onError: (error: any) => {
        showSnackbar({
          type: 'error',
          title: 'Error',
          description: getErrorMessage(error),
        });
      },
    });
  };

  const isLoading = uploadDocumentsMutation.isPending;

  return (
    <ScreenWrapper withBottomInset={false}>
      <View style={styles.container}>
        <AuthHeader onBack={() => navigation.goBack()} />
        <KeyboardWrapper contentContainerStyle={styles.innerContent}>
          <StepIndicator currentStep={2} totalSteps={3} />

          <Text variant="medium" size={16} style={styles.title}>
            {t('auth.onboarding.mechanic.step2.title')}
          </Text>
          <Text color={theme.colors.gray500} size={14} style={styles.subtitle}>
            {t('auth.onboarding.mechanic.step2.subtitle')}
          </Text>
          <Text color={theme.colors.gray400} size={11} style={styles.formats}>
            Accepted formats: PDF, JPG, PNG (Max 5MB)
          </Text>

          <View style={styles.form}>
            <DocumentUploadBox
              label={t('auth.onboarding.mechanic.step2.aadhar')}
              description="Upload front side"
              onUpload={() => handleUploadClick('aadhar')}
              isUploaded={!!documents.aadhar}
              leftIcon={<DocumentIcon size={20} color={theme.colors.gray600} />}
              onClear={() => setDocuments(prev => ({ ...prev, aadhar: null }))}
              required
            />
            <DocumentUploadBox
              label={t('auth.onboarding.mechanic.step2.drivingLicense')}
              description="Required for service verification"
              onUpload={() => handleUploadClick('driving_license')}
              isUploaded={!!documents.driving_license}
              leftIcon={<DocumentIcon size={20} color={theme.colors.gray600} />}
              onClear={() => setDocuments(prev => ({ ...prev, driving_license: null }))}
              required
            />
            <DocumentUploadBox
              label={t('auth.onboarding.mechanic.step2.experienceCert')}
              description="Optional but recommended"
              onUpload={() => handleUploadClick('experience')}
              isUploaded={!!documents.experience}
              leftIcon={<Document1Icon size={20} color={theme.colors.gray600} />}
              onClear={() => setDocuments(prev => ({ ...prev, experience: null }))}
            />
            <DocumentUploadBox
              label={t('auth.onboarding.mechanic.step2.qualificationCert')}
              description="Upload any qualification certificate"
              onUpload={() => handleUploadClick('qualification')}
              isUploaded={!!documents.qualification}
              leftIcon={<Document1Icon size={20} color={theme.colors.gray600} />}
              onClear={() => setDocuments(prev => ({ ...prev, qualification: null }))}
            />
          </View>
        </KeyboardWrapper>
      </View>

      <ScreenFooter>
        <Button
          title={isLoading ? t('common.saving', 'Saving...') : t('common.continue')}
          onPress={handleContinue}
          style={styles.button}
          loading={isLoading}
          disabled={isLoading}
        />
        <View style={styles.securityRow}>
          <Text align="center" size={11} color={theme.colors.gray500}>
            🔒 Your documents are secure and used only for verification.
          </Text>
        </View>
      </ScreenFooter>

      <GlobalBottomSheet
        visible={bottomSheetVisible}
        onClose={() => setBottomSheetVisible(false)}
        title="Upload Image"
      >
        <View style={styles.bottomSheetContent}>
          <TouchableOpacity style={styles.optionItem} onPress={() => handleImagePick('camera')}>
            <CameraIcon size={20} color={theme.colors.gray700} />
            <Text style={styles.optionText}>Camera</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.optionItem} onPress={() => handleImagePick('gallery')}>
            <GalleryIcon size={20} color={theme.colors.gray700} />
            <Text style={styles.optionText}>Gallery</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.optionItem} onPress={() => handleImagePick('gallery')}>
            <GalleryIcon size={20} color={theme.colors.gray700} />
            <Text style={styles.optionText}>Choose from Media</Text>
          </TouchableOpacity>
        </View>
      </GlobalBottomSheet>
    </ScreenWrapper>
  );
};

export default DocumentVerification;
