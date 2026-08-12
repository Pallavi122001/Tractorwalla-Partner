import React, { useState } from 'react';
import { Switch, PermissionsAndroid, Platform, Keyboard } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@theme';
import {
  View,
  Text,
  Button,
  ScreenWrapper,
  AuthHeader,
  TouchableOpacity,
  Input as TextInput,
  KeyboardWrapper,
  ScreenFooter,
  GlobalBottomSheet,
} from '@components';
import StepIndicator from '../components/StepIndicator';
import DocumentUploadBox from '../components/DocumentUploadBox';
import { BillIcon, DocumentIcon, Document1Icon, CameraIcon, GalleryIcon } from '@assets/icons';
import { launchCamera, launchImageLibrary, ImagePickerResponse } from 'react-native-image-picker';
import { useSnackbarStore } from '@store/useSnackbarStore';
import { getErrorMessage, getSuccessMessage } from '@utils/error';
import { validateImage } from '@utils/imageValidation';
import { useUpdateEngineerProfile, useSupplierStep1, useServiceEngineerOnboardingStatus, useSupplierOnboardingStatus } from '@hooks';
import { createStyles } from './styles';

const BasicProfile = ({ navigation, route }: any) => {
  const scrollRef = React.useRef<any>(null);
  const specInputRef = React.useRef<any>(null);
  const brandInputRef = React.useRef<any>(null);

  const { role } = route.params;
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);

  const isSupplier = role === 'supplier';

  // Form State
  const [formData, setFormData] = useState<{
    fullName: string;
    email: string;
    permanentAddress: string;
    experience: string;
    qualification: string;
    shopName: string;
    gstNumber: string;
    hasGst: boolean;
    idProof: string | null;
    shopLicense: string | null;
    electricityBill: string | null;
  }>({
    fullName: '',
    email: '',
    permanentAddress: '',
    experience: '',
    qualification: '',
    shopName: '',
    gstNumber: '',
    hasGst: false,
    idProof: null,
    shopLicense: null,
    electricityBill: null,
  });

  const [specializations, setSpecializations] = useState<string[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [showCustomSpec, setShowCustomSpec] = useState(false);
  const [showCustomBrand, setShowCustomBrand] = useState(false);
  const [customSpec, setCustomSpec] = useState('');
  const [customBrand, setCustomBrand] = useState('');

  const [bottomSheetVisible, setBottomSheetVisible] = useState(false);
  const [activeUpload, setActiveUpload] = useState<string | null>(null);

  const { data: engineerOnboardingData } = useServiceEngineerOnboardingStatus(!isSupplier);
  const { data: supplierOnboardingData } = useSupplierOnboardingStatus(isSupplier);

  React.useEffect(() => {
    if (showCustomSpec || showCustomBrand) {
      setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      }, 200);
    }
  }, [showCustomSpec, showCustomBrand]);

  const specOptions = [
    'Tractor Engine',
    'Hydraulics',
    'Electrical System',
    'Tyre Service',
    'Full Tractor Service',
  ];

  const brandOptions = [
    'Mahindra',
    'Swaraj',
    'Sonalika',
    'Eicher',
    'John Deere',
    'New Holland',
  ];

  const toggleSelection = (item: string, state: string[], setState: any) => {
    if (state.includes(item)) {
      setState(state.filter(i => i !== item));
    } else {
      setState([...state, item]);
    }
  };

  const handleAddTag = (value: string, list: string[], setList: (val: string[]) => void, clearInput: () => void) => {
    const trimmed = value.trim();
    if (trimmed && !list.includes(trimmed)) {
      setList([...list, trimmed]);
    }
    clearInput();
  };

  const showSnackbar = useSnackbarStore(state => state.showSnackbar);
  const updateEngineerProfile = useUpdateEngineerProfile();
  const supplierStep1 = useSupplierStep1();

  React.useEffect(() => {
    if (!isSupplier && engineerOnboardingData?.serviceEngineer) {
      const se = engineerOnboardingData.serviceEngineer;
      setFormData(prev => ({
        ...prev,
        fullName: se.name || prev.fullName,
        email: se.email || prev.email,
        permanentAddress: se.permanentAddress || prev.permanentAddress,
        experience: se.yearsOfExperience ? String(se.yearsOfExperience) : prev.experience,
        qualification: se.qualification || prev.qualification,
      }));
      if (se.specializations && se.specializations.length > 0) {
        setSpecializations(se.specializations);
      }
      if (se.tractorBrands && se.tractorBrands.length > 0) {
        setBrands(se.tractorBrands);
      }
    } else if (isSupplier && supplierOnboardingData?.supplier) {
      const sup = supplierOnboardingData.supplier;
      setFormData(prev => ({
        ...prev,
        fullName: sup.name || prev.fullName,
        email: sup.email || prev.email,
        shopName: sup.shopName || prev.shopName,
        permanentAddress: sup.permanentAddress || prev.permanentAddress,
        hasGst: sup.hasGst !== undefined ? sup.hasGst : prev.hasGst,
        gstNumber: sup.gstNumber || prev.gstNumber,
      }));
    }
  }, [isSupplier, engineerOnboardingData, supplierOnboardingData]);

  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(com|in|org|net|co|edu|gov|io|me|info|biz)$/i;

  const isFormValid = isSupplier ? (
    !!formData.fullName.trim() &&
    !!formData.email.trim() && emailRegex.test(formData.email.trim()) &&
    !!formData.shopName.trim() &&
    !!formData.permanentAddress.trim() &&
    !!formData.idProof &&
    !!formData.shopLicense &&
    (!formData.hasGst || !!formData.gstNumber.trim())
  ) : (
    !!formData.fullName.trim() &&
    !!formData.email.trim() && emailRegex.test(formData.email.trim()) &&
    !!formData.permanentAddress.trim() &&
    !!formData.experience.trim()
  );

  const handleContinue = () => {

    if (isSupplier) {
      if (!formData.fullName.trim()) {
        showSnackbar({
          type: 'error',
          title: 'Validation Error',
          description: 'Full name is required',
        });
        return;
      }
      if (!formData.email.trim()) {
        showSnackbar({
          type: 'error',
          title: 'Validation Error',
          description: 'Email is required',
        });
        return;
      }
      if (!emailRegex.test(formData.email.trim())) {
        showSnackbar({
          type: 'error',
          title: 'Validation Error',
          description: 'Please enter a valid email address',
        });
        return;
      }
      if (!formData.shopName.trim()) {
        showSnackbar({
          type: 'error',
          title: 'Validation Error',
          description: 'Shop name is required',
        });
        return;
      }
      if (!formData.permanentAddress.trim()) {
        showSnackbar({
          type: 'error',
          title: 'Validation Error',
          description: 'Permanent address is required',
        });
        return;
      }
      if (!formData.idProof) {
        showSnackbar({
          type: 'error',
          title: 'Validation Error',
          description: 'ID Proof is required',
        });
        return;
      }
      if (!formData.shopLicense) {
        showSnackbar({
          type: 'error',
          title: 'Validation Error',
          description: 'Shop License is required',
        });
        return;
      }
      if (formData.hasGst && !formData.gstNumber.trim()) {
        showSnackbar({
          type: 'error',
          title: 'Validation Error',
          description: 'GST Number is required when GST is enabled',
        });
        return;
      }

      // Build multipart Form Data for Supplier Step 1
      const body = new FormData();
      body.append('name', formData.fullName.trim());
      body.append('email', formData.email.trim());
      body.append('shopName', formData.shopName.trim());
      body.append('permanentAddress', formData.permanentAddress.trim());
      body.append('hasGst', String(formData.hasGst));
      if (formData.hasGst && formData.gstNumber) {
        body.append('gstNumber', formData.gstNumber.trim());
      }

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

      appendFile('idProof', formData.idProof);
      appendFile('shopLicense', formData.shopLicense);
      if (formData.electricityBill) {
        appendFile('electricityBill', formData.electricityBill);
      }

      supplierStep1.mutate(body, {
        onSuccess: (data: any) => {
          showSnackbar({
            type: 'success',
            title: 'Success',
            description: getSuccessMessage(data, 'Profile and documents uploaded successfully'),
          });
          navigation.navigate('BrandSelection', { role });
        },
        onError: (error: any) => {
          showSnackbar({
            type: 'error',
            title: 'Error',
            description: getErrorMessage(error),
          });
        },
      });
    } else {
      if (!formData.fullName.trim()) {
        showSnackbar({
          type: 'error',
          title: 'Validation Error',
          description: 'Full name is required',
        });
        return;
      }
      if (!formData.email.trim()) {
        showSnackbar({
          type: 'error',
          title: 'Validation Error',
          description: 'Email is required',
        });
        return;
      }
      if (!emailRegex.test(formData.email.trim())) {
        showSnackbar({
          type: 'error',
          title: 'Validation Error',
          description: 'Please enter a valid email address',
        });
        return;
      }
      if (!formData.permanentAddress.trim()) {
        showSnackbar({
          type: 'error',
          title: 'Validation Error',
          description: 'Address is required',
        });
        return;
      }
      if (!formData.experience.trim()) {
        showSnackbar({
          type: 'error',
          title: 'Validation Error',
          description: 'Years of experience is required',
        });
        return;
      }

      const payload = {
        name: formData.fullName.trim(),
        email: formData.email.trim(),
        permanentAddress: formData.permanentAddress.trim(),
        yearsOfExperience: Number(formData.experience),
        qualification: formData.qualification.trim() || undefined,
        specializations,
        tractorBrands: brands,
      };

      updateEngineerProfile.mutate(payload, {
        onSuccess: (data: any) => {
          showSnackbar({
            type: 'success',
            title: 'Success',
            description: getSuccessMessage(data, 'Profile details saved successfully'),
          });
          navigation.navigate('DocumentVerification', { role });
        },
        onError: (error: any) => {
          showSnackbar({
            type: 'error',
            title: 'Error',
            description: getErrorMessage(error),
          });
        },
      });
    }
  };

  const isMutating = updateEngineerProfile.isPending || supplierStep1.isPending;

  const handleUploadClick = (docType: string) => {
    Keyboard.dismiss();
    setActiveUpload(docType);
    setTimeout(() => {
      setBottomSheetVisible(true);
    }, 150);
  };

  const handleImagePick = async (source: 'camera' | 'gallery') => {
    setBottomSheetVisible(false);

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
          setFormData(prev => ({
            ...prev,
            [activeUpload]: uri || null,
          }));
        }
      }
    } catch (error) {
      console.error('ImagePicker Error:', error);
    }
  };

  return (
    <ScreenWrapper withBottomInset={false}>
      <AuthHeader onBack={() => navigation.goBack()} />
      <KeyboardWrapper scrollRef={scrollRef} contentContainerStyle={styles.innerContent}>
        <StepIndicator currentStep={1} totalSteps={3} />

        <Text variant="medium" size={16} style={styles.title}>
          {t(isSupplier ? 'auth.onboarding.supplier.step1.title' : 'auth.onboarding.mechanic.step1.title')}
        </Text>
        <Text color={theme.colors.gray500} size={14} style={styles.subtitle}>
          {t(isSupplier ? 'auth.onboarding.supplier.step1.subtitle' : 'auth.onboarding.mechanic.step1.subtitle')}
        </Text>

        <View style={styles.form}>
          <TextInput
            label={t('auth.onboarding.mechanic.step1.fullName')}
            placeholder={t('auth.onboarding.mechanic.step1.placeholders.fullName')}
            value={formData.fullName}
            onChangeText={text => setFormData({ ...formData, fullName: text })}
            maxLength={30}
            validationType="name"
            required
          />

          <TextInput
            label={t('auth.onboarding.mechanic.step1.email', 'Enter Email')}
            placeholder={t('auth.onboarding.mechanic.step1.placeholders.email', 'Enter your email')}
            value={formData.email}
            onChangeText={text => setFormData({ ...formData, email: text })}
            keyboardType="email-address"
            autoCapitalize="none"
            maxLength={50}
            validationType="email"
            required
          />

          {isSupplier && (
            <TextInput
              label={t('auth.onboarding.supplier.step1.shopName')}
              placeholder="Enter your shop name"
              value={formData.shopName}
              onChangeText={text => setFormData({ ...formData, shopName: text })}
              maxLength={30}
              validationType="alphanumeric"
              required
            />
          )}

          <TextInput
            label={t('auth.onboarding.mechanic.step1.permanentAddress')}
            placeholder={t('auth.onboarding.mechanic.step1.placeholders.address')}
            value={formData.permanentAddress}
            onChangeText={text => setFormData({ ...formData, permanentAddress: text })}
            maxLength={150}
            validationType="alphanumeric"
            required
          />

          {!isSupplier ? (
            <>
              <TextInput
                label={t('auth.onboarding.mechanic.step1.experience')}
                placeholder={t('auth.onboarding.mechanic.step1.placeholders.experience')}
                value={formData.experience}
                onChangeText={text => setFormData({ ...formData, experience: text })}
                keyboardType="numeric"
                maxLength={2}
                required
              />
              <TextInput
                label={t('auth.onboarding.mechanic.step1.qualification')}
                placeholder={t('auth.onboarding.mechanic.step1.placeholders.qualification')}
                value={formData.qualification}
                onChangeText={text => setFormData({ ...formData, qualification: text })}
                maxLength={30}
                validationType="alphanumeric"
              />

              <Text variant="semiBold" size={13} style={styles.label}>
                {t('auth.onboarding.mechanic.step1.specialization')}
              </Text>
              <View style={styles.tagContainer}>
                {[...specOptions, ...specializations.filter((s: string) => !specOptions.includes(s))].map((spec: string) => (
                  <TouchableOpacity
                    key={spec}
                    style={[
                      styles.tag,
                      specializations.includes(spec) && styles.tagSelected,
                    ]}
                    onPress={() => toggleSelection(spec, specializations, setSpecializations)}
                  >
                    <Text
                      size={12}
                      color={specializations.includes(spec) ? theme.colors.white : theme.colors.gray700}
                    >
                      {spec}
                    </Text>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity
                  style={styles.addTag}
                  onPress={() => {
                    setShowCustomSpec(true);
                    setTimeout(() => specInputRef.current?.focus(), 100);
                  }}
                >
                  <Text size={16} color={theme.colors.gray500}>+</Text>
                </TouchableOpacity>
              </View>

              {showCustomSpec && (
                <View style={styles.inputWithAddContainer}>
                  <TextInput
                    ref={specInputRef}
                    placeholder={t('auth.onboarding.mechanic.step1.placeholders.specialization')}
                    value={customSpec}
                    onChangeText={setCustomSpec}
                    maxLength={30}
                    validationType="alphanumeric"
                    onSubmitEditing={() => handleAddTag(customSpec, specializations, setSpecializations, () => {
                      setCustomSpec('');
                      setShowCustomSpec(false);
                    })}
                    returnKeyType="done"
                    wrapperStyle={styles.inputWithAddWrapper}
                  />
                  <TouchableOpacity
                    style={styles.inlineAddBtn}
                    onPress={() => handleAddTag(customSpec, specializations, setSpecializations, () => {
                      setCustomSpec('');
                      setShowCustomSpec(false);
                    })}
                  >
                    <Text style={styles.inlineAddBtnText}>{t('common.add', 'Add')}</Text>
                  </TouchableOpacity>
                </View>
              )}

              <Text variant="semiBold" size={13} style={styles.label}>
                {t('auth.onboarding.mechanic.step1.brands')}
              </Text>
              <View style={styles.tagContainer}>
                {[...brandOptions, ...brands.filter((b: string) => !brandOptions.includes(b))].map((brand: string) => (
                  <TouchableOpacity
                    key={brand}
                    style={[
                      styles.tag,
                      brands.includes(brand) && styles.tagSelected,
                    ]}
                    onPress={() => toggleSelection(brand, brands, setBrands)}
                  >
                    <Text
                      size={12}
                      color={brands.includes(brand) ? theme.colors.white : theme.colors.gray700}
                    >
                      {brand}
                    </Text>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity
                  style={styles.addTag}
                  onPress={() => {
                    setShowCustomBrand(true);
                    setTimeout(() => brandInputRef.current?.focus(), 100);
                  }}
                >
                  <Text size={16} color={theme.colors.gray500}>+</Text>
                </TouchableOpacity>
              </View>

              {showCustomBrand && (
                <View style={styles.inputWithAddContainer}>
                  <TextInput
                    ref={brandInputRef}
                    placeholder={t('auth.onboarding.mechanic.step1.placeholders.brands')}
                    value={customBrand}
                    onChangeText={setCustomBrand}
                    maxLength={30}
                    validationType="alphanumeric"
                    onSubmitEditing={() => handleAddTag(customBrand, brands, setBrands, () => {
                      setCustomBrand('');
                      setShowCustomBrand(false);
                    })}
                    returnKeyType="done"
                    wrapperStyle={styles.inputWithAddWrapper}
                  />
                  <TouchableOpacity
                    style={styles.inlineAddBtn}
                    onPress={() => handleAddTag(customBrand, brands, setBrands, () => {
                      setCustomBrand('');
                      setShowCustomBrand(false);
                    })}
                  >
                    <Text style={styles.inlineAddBtnText}>{t('common.add', 'Add')}</Text>
                  </TouchableOpacity>
                </View>
              )}
            </>
          ) : (
            <>
              <View style={{ paddingTop: 10 }}>
                <DocumentUploadBox
                  label={t('auth.onboarding.supplier.step1.idProof', 'ID Proof')}
                  description="upload front side"
                  onUpload={() => handleUploadClick('idProof')}
                  isUploaded={!!formData.idProof}
                  leftIcon={<Document1Icon size={20} color={theme.colors.gray600} />}
                  onClear={() => setFormData(prev => ({ ...prev, idProof: null }))}
                  required
                  style={styles.uploadBox}
                />

                <DocumentUploadBox
                  label={t('auth.onboarding.supplier.step1.shopLicense')}
                  description="Accepted formats: PDF, JPG, PNG (Max 5MB)"
                  onUpload={() => handleUploadClick('shopLicense')}
                  isUploaded={!!formData.shopLicense}
                  leftIcon={<DocumentIcon size={20} color={theme.colors.brandRed} />}
                  onClear={() => setFormData(prev => ({ ...prev, shopLicense: null }))}
                  required
                  style={styles.uploadBox}
                />

                <DocumentUploadBox
                  label={t('auth.onboarding.supplier.step1.electricityBill')}
                  description="upload front side"
                  onUpload={() => handleUploadClick('electricityBill')}
                  isUploaded={!!formData.electricityBill}
                  leftIcon={<BillIcon size={20} color={theme.colors.brandRed} />}
                  onClear={() => setFormData(prev => ({ ...prev, electricityBill: null }))}
                  style={styles.uploadBox}
                />

                <View style={styles.toggleRow}>
                  <Text variant="semiBold" size={13}>
                    {t('auth.onboarding.supplier.step1.gstToggle')}
                  </Text>
                  <Switch
                    value={formData.hasGst}
                    onValueChange={val => setFormData({ ...formData, hasGst: val })}
                    trackColor={{ false: theme.colors.gray300, true: theme.colors.brandGreen }}
                    thumbColor={theme.colors.white}
                  />
                </View>

                {formData.hasGst && (
                  <TextInput
                    label={t('auth.onboarding.supplier.step1.gstNumber')}
                    placeholder={t('auth.onboarding.supplier.step1.placeholders.gstNumber')}
                    value={formData.gstNumber}
                    onChangeText={text => setFormData({ ...formData, gstNumber: text })}
                    maxLength={15}
                    validationType="alphanumeric"
                    required
                  />
                )}
              </View>
            </>
          )}
        </View>
      </KeyboardWrapper>

      <ScreenFooter>
        <Button
          title={isMutating ? t('common.saving', 'Saving...') : t('common.continue')}
          onPress={handleContinue}
          loading={isMutating}
          disabled={isMutating || !isFormValid}
        />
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

export default BasicProfile;
