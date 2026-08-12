import React, { useState, useRef, useEffect } from 'react';
import { Image, KeyboardAvoidingView, Platform, TouchableOpacity, ScrollView, TextInput, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@theme';
import {
  Text,
  SecondaryHeader,
  ScreenWrapper,
  Input,
  Button,
  View,
  ScreenFooter,
} from '@components';
import { createStyles } from './styles';
import { CameraIcon, UserStarIcon } from '@assets/icons';
import { launchImageLibrary } from 'react-native-image-picker';
import { useAuthStore } from '@store/useAuthStore';
import { useSnackbarStore } from '@store/useSnackbarStore';
import { getErrorMessage, getSuccessMessage } from '@utils/error';
import {
  useUpdateEngineerProfileDetails,
  useUpdateEngineerProfilePhoto,
  useUpdateSupplierProfileDetails,
  useUpdateSupplierProfilePhoto,
} from '@hooks';
import { validateImage } from '@utils/imageValidation';
import { getAbsoluteUrl } from '@utils/urlHelper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@navigation/NavigationTypes';
import { DummyUserImage } from '@assets/images';

type Props = NativeStackScreenProps<RootStackParamList, 'UpdateProfile'>;

const SPECIALIZATION_OPTIONS = [
  'Tractor Engine',
  'Hydraulics',
  'Electrical Repair',
  'Tyre Service',
  'Full Tractor Service',
];

const BRAND_OPTIONS = [
  'Mahindra',
  'Swaraj',
  'Sonalika',
  'Eicher',
  'John Deere',
  'New Holland',
];

const UpdateProfileScreen = ({ navigation }: Props) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);

  const isSupplier = user?.role?.toLowerCase() === 'supplier';

  const updateEngineerProfileDetails = useUpdateEngineerProfileDetails();
  const uploadEngineerPhoto = useUpdateEngineerProfilePhoto();
  const updateSupplierProfileDetails = useUpdateSupplierProfileDetails();
  const uploadSupplierPhoto = useUpdateSupplierProfilePhoto();

  const updateProfileDetails = isSupplier ? updateSupplierProfileDetails : updateEngineerProfileDetails;
  const uploadPhoto = isSupplier ? uploadSupplierPhoto : uploadEngineerPhoto;
  const showSnackbar = useSnackbarStore(state => state.showSnackbar);

  const cleanPhoneNumber = (phoneStr?: string) => {
    if (!phoneStr) return '';
    const digitsOnly = String(phoneStr).replace(/[^0-9]/g, '');
    if (digitsOnly.length >= 10) {
      return digitsOnly.slice(-10);
    }
    return phoneStr;
  };

  const getPhoneFromUser = (u: any) => {
    return u?.contact?.phone || u?.personalDetails?.phone || u?.phone || u?.overview?.phone || '';
  };

  const getAltPhoneFromUser = (u: any) => {
    return u?.contact?.alternatePhone || u?.personalDetails?.alternatePhone || u?.alternatePhone || u?.overview?.alternatePhone || '';
  };

  // --- Shared State ---
  const [profileImage, setProfileImage] = useState(user?.overview?.profilePhotoUrl || user?.overview?.profileImageUrl || user?.profilePhotoUrl || user?.profileImage || user?.profilePhoto || user?.photo || '');
  const [fullName, setFullName] = useState(user?.personalDetails?.name || user?.overview?.name || user?.name || '');
  const [address, setAddress] = useState(user?.personalDetails?.permanentAddress || user?.permanentAddress || user?.address || '');
  const [experience, setExperience] = useState(user?.personalDetails?.yearsOfExperience?.toString() || user?.yearsOfExperience?.toString() || '');
  const [phone, setPhone] = useState(cleanPhoneNumber(getPhoneFromUser(user)));
  const [altPhone, setAltPhone] = useState(cleanPhoneNumber(getAltPhoneFromUser(user)));
  const [email, setEmail] = useState(user?.email || user?.personalDetails?.email || user?.overview?.email || '');

  // --- Service Engineer State ---
  const [qualification, setQualification] = useState(user?.personalDetails?.qualification || user?.qualification || '');
  const [selectedSpecs, setSelectedSpecs] = useState<string[]>(user?.personalDetails?.specializations || user?.specializations || []);
  const [selectedBrands, setSelectedBrands] = useState<string[]>(user?.personalDetails?.tractorBrands || user?.tractorBrands || []);
  const [availability, setAvailability] = useState<'available' | 'unavailable'>(
    (user?.personalDetails?.availabilityStatus || user?.overview?.availabilityStatus || user?.availabilityStatus) === 'not_available' ? 'unavailable' : 'available'
  );

  // --- Supplier State ---
  const [storeName, setStoreName] = useState(user?.shopName || '');
  const [gstNumber, setGstNumber] = useState(user?.gstNumber || '');

  useEffect(() => {
    if (user) {
      const userAvailability = (user?.personalDetails?.availabilityStatus || user?.overview?.availabilityStatus || user?.availabilityStatus) === 'not_available' ? 'unavailable' : 'available';
      setAvailability(userAvailability);
      setPhone(cleanPhoneNumber(getPhoneFromUser(user)));
      setAltPhone(cleanPhoneNumber(getAltPhoneFromUser(user)));
    }
  }, [user]);

  // --- Input Refs & Temp Values ---
  const specInputRef = useRef<TextInput>(null);
  const brandInputRef = useRef<TextInput>(null);
  const [specInput, setSpecInput] = useState('');
  const [brandInput, setBrandInput] = useState('');
  const [showSpecInput, setShowSpecInput] = useState(false);
  const [showBrandInput, setShowBrandInput] = useState(false);

  const getAvatarSource = () => {
    if (profileImage) {
      return { uri: getAbsoluteUrl(profileImage) };
    }
    return DummyUserImage;
  };

  const handlePickImage = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 1,
      includeBase64: false,
    });
    if (result.assets && result.assets.length > 0) {
      const photo = result.assets[0];
      if (!validateImage(photo)) return;

      const uri = photo.uri || '';
      setProfileImage(uri);

      if (photo.uri) {
        const formData = new FormData();
        formData.append('photo', {
          uri: Platform.OS === 'android' ? photo.uri : photo.uri.replace('file://', ''),
          type: photo.type || 'image/jpeg',
          name: photo.fileName || 'profile.jpg',
        } as any);

        uploadPhoto.mutate(formData, {
          onSuccess: (res) => {
            showSnackbar({
              type: 'success',
              title: 'Success',
              description: getSuccessMessage(res, 'Profile photo updated successfully'),
            });
            const photoUrl = res?.profile?.profilePhotoUrl || res?.profile?.profileImageUrl || res?.profile?.profilePhoto || res?.profile?.photo || res?.profile?.profileImage;
            if (photoUrl) {
              setProfileImage(photoUrl);
            }
          },
          onError: (err: any) => {
            showSnackbar({
              type: 'error',
              title: 'Upload Failed',
              description: getErrorMessage(err),
            });
          }
        });
      }
    }
  };

  const toggleTag = (tag: string, list: string[], setList: (val: string[]) => void) => {
    if (list.includes(tag)) {
      setList(list.filter((t) => t !== tag));
    } else {
      setList([...list, tag]);
    }
  };

  const handleAddTag = (value: string, list: string[], setList: (val: string[]) => void, clearInput: () => void) => {
    const trimmed = value.trim();
    if (trimmed && !list.includes(trimmed)) {
      setList([...list, trimmed]);
    }
    clearInput();
  };

  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(com|in|org|net|co|edu|gov|io|me|info|biz)$/i;
  const isFormValid = isSupplier ? (
    !!fullName.trim() &&
    !!email.trim() && emailRegex.test(email.trim()) &&
    !!storeName.trim() &&
    !!address.trim() &&
    !!experience.trim() &&
    (!gstNumber || gstNumber.trim().length > 0)
  ) : (
    !!fullName.trim() &&
    !!email.trim() && emailRegex.test(email.trim()) &&
    !!address.trim() &&
    !!experience.trim()
  );

  const handleSave = () => {
    const payload = isSupplier ? {
      name: fullName,
      email: email,
      shopName: storeName,
      permanentAddress: address,
      yearsOfExperience: experience ? Number(experience) || 0 : 0,
      hasGst: gstNumber.trim().length > 0,
      gstNumber: gstNumber,
      alternatePhone: altPhone,
      isOnline: availability === 'available',
      availabilityStatus: availability === 'available' ? 'available' : 'not_available',
    } : {
      name: fullName,
      email: email,
      permanentAddress: address,
      yearsOfExperience: experience,
      qualification: qualification,
      specializations: selectedSpecs,
      tractorBrands: selectedBrands,
      alternatePhone: altPhone,
      isOnline: availability === 'available',
      availabilityStatus: availability === 'available' ? 'available' : 'not_available',
      city: user?.city || user?.personalDetails?.city || user?.overview?.city || '',
      state: user?.state || user?.personalDetails?.state || user?.overview?.state || '',
      currentLocation: user?.currentLocation || user?.personalDetails?.currentLocation || user?.location?.currentLocation || user?.overview?.location || address || '',
    };

    updateProfileDetails.mutate(payload, {
      onSuccess: (data: any) => {
        showSnackbar({
          type: 'success',
          title: 'Success',
          description: getSuccessMessage(data, 'Profile updated successfully'),
        });
        navigation.goBack();
      },
      onError: (err: any) => {
        showSnackbar({
          type: 'error',
          title: 'Error',
          description: getErrorMessage(err),
        });
      }
    });
  };

  const renderLabel = (label: string, optional = false) => (
    <View style={styles.labelRow}>
      <Text style={styles.label}>{label}</Text>
      {optional && <Text style={styles.optionalLabel}>{t('main.profile.updateProfile.optional')}</Text>}
    </View>
  );

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <SecondaryHeader
          title={t('main.profile.updateProfile.title')}
          onBack={() => navigation.goBack()}
        />

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.innerContent}>
              {/* Avatar Section */}
              <View style={styles.avatarSection}>
                <View style={styles.avatarContainer}>
                  <Image
                    source={getAvatarSource()}
                    style={styles.avatarImage}
                  />
                  {uploadPhoto.isPending && (
                    <View style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: 'rgba(0, 0, 0, 0.4)',
                      justifyContent: 'center',
                      alignItems: 'center',
                      borderRadius: 50,
                    }}>
                      <ActivityIndicator size="small" color={theme.colors.white || '#ffffff'} />
                    </View>
                  )}
                  <TouchableOpacity
                    style={[styles.cameraBadge, uploadPhoto.isPending && { opacity: 0.6 }]}
                    onPress={handlePickImage}
                    disabled={uploadPhoto.isPending}
                    activeOpacity={0.8}
                  >
                    <CameraIcon size={16} color={theme.colors.AzureBlue} />
                  </TouchableOpacity>
                </View>
                <TouchableOpacity onPress={handlePickImage} disabled={uploadPhoto.isPending} style={uploadPhoto.isPending && { opacity: 0.6 }}>
                  <Text style={styles.changePhotoText}>{t('main.profile.updateProfile.changePhoto')}</Text>
                </TouchableOpacity>
              </View>

              {/* Personal Details Card */}
              <View style={styles.sectionCard}>
                <View style={styles.sectionHeader}>
                  <UserStarIcon size={18} color={theme.colors.AzureBlue} />
                  <Text style={styles.sectionTitle}>{t('main.profile.updateProfile.personalDetails')}</Text>
                </View>

                <View style={styles.formGroup}>
                  {renderLabel(t('main.profile.updateProfile.fullName'))}
                  <Input
                    placeholder={t('main.profile.updateProfile.placeholders.name')}
                    value={fullName}
                    onChangeText={setFullName}
                    maxLength={30}
                    validationType="name"
                  />
                </View>

                <View style={styles.formGroup}>
                  {renderLabel(t('main.profile.updateProfile.email'))}
                  <Input
                    placeholder={t('main.profile.updateProfile.placeholders.email')}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    maxLength={50}
                    validationType="email"
                  />
                </View>

                {isSupplier && (
                  <View style={styles.formGroup}>
                    {renderLabel(t('main.profile.updateProfile.storeName'))}
                    <Input
                      placeholder={t('main.profile.updateProfile.placeholders.storeName')}
                      value={storeName}
                      onChangeText={setStoreName}
                      maxLength={30}
                      validationType="alphanumeric"
                    />
                  </View>
                )}

                <View style={styles.formGroup}>
                  {renderLabel(t('main.profile.updateProfile.address'))}
                  <Input
                    placeholder={t('main.profile.updateProfile.placeholders.address')}
                    value={address}
                    onChangeText={setAddress}
                    maxLength={150}
                    validationType="alphanumeric"
                  />
                </View>

                <View style={styles.formGroup}>
                  {renderLabel(t('main.profile.updateProfile.experience'))}
                  <Input
                    placeholder={t('main.profile.updateProfile.placeholders.experience')}
                    value={experience}
                    onChangeText={setExperience}
                    maxLength={2}
                    keyboardType="numeric"
                  />
                </View>

                {!isSupplier ? (
                  <>
                    <View style={styles.formGroup}>
                      {renderLabel(t('main.profile.updateProfile.qualification'), true)}
                      <Input
                        placeholder={t('main.profile.updateProfile.placeholders.qualification')}
                        value={qualification}
                        onChangeText={setQualification}
                        maxLength={30}
                        validationType="alphanumeric"
                      />
                    </View>

                    <View style={styles.formGroup}>
                      {renderLabel(t('main.profile.updateProfile.specialization'))}
                      <View style={styles.tagWrapper}>
                        {SPECIALIZATION_OPTIONS.map((spec) => (
                          <TouchableOpacity
                            key={spec}
                            style={[
                              styles.tagItem,
                              selectedSpecs.includes(spec) && styles.tagItemSelected,
                            ]}
                            onPress={() => toggleTag(spec, selectedSpecs, setSelectedSpecs)}
                          >
                            <Text
                              style={[
                                styles.tagText,
                                selectedSpecs.includes(spec) && styles.tagTextSelected,
                              ]}
                            >
                              {spec}
                            </Text>
                          </TouchableOpacity>
                        ))}
                        {/* Custom tags added by user */}
                        {selectedSpecs.filter(s => !SPECIALIZATION_OPTIONS.includes(s)).map((spec) => (
                          <TouchableOpacity
                            key={spec}
                            style={[styles.tagItem, styles.tagItemSelected]}
                            onPress={() => toggleTag(spec, selectedSpecs, setSelectedSpecs)}
                          >
                            <Text style={[styles.tagText, styles.tagTextSelected]}>{spec}</Text>
                          </TouchableOpacity>
                        ))}
                        <TouchableOpacity
                          style={styles.addTagButton}
                          onPress={() => {
                            setShowSpecInput(true);
                            setTimeout(() => specInputRef.current?.focus(), 100);
                          }}
                        >
                          <Text style={{ fontSize: 11, color: theme.colors.gray400 }}>Add +</Text>
                        </TouchableOpacity>
                      </View>
                      {showSpecInput && (
                        <View style={styles.inputWithAddContainer}>
                          <Input
                            ref={specInputRef}
                            placeholder={t('main.profile.updateProfile.placeholders.specialization')}
                            value={specInput}
                            onChangeText={setSpecInput}
                            maxLength={30}
                            validationType="alphanumeric"
                            onSubmitEditing={() => handleAddTag(specInput, selectedSpecs, setSelectedSpecs, () => {
                              setSpecInput('');
                              setShowSpecInput(false);
                            })}
                            returnKeyType="done"
                            wrapperStyle={styles.inputWithAddWrapper}
                          />
                          <TouchableOpacity
                            style={styles.inlineAddBtn}
                            onPress={() => handleAddTag(specInput, selectedSpecs, setSelectedSpecs, () => {
                              setSpecInput('');
                              setShowSpecInput(false);
                            })}
                          >
                            <Text style={styles.inlineAddBtnText}>{t('common.add', 'Add')}</Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>

                    <View style={styles.formGroup}>
                      {renderLabel(t('main.profile.updateProfile.brands'))}
                      <View style={styles.tagWrapper}>
                        {BRAND_OPTIONS.map((brand) => (
                          <TouchableOpacity
                            key={brand}
                            style={[
                              styles.tagItem,
                              selectedBrands.includes(brand) && styles.tagItemSelected,
                            ]}
                            onPress={() => toggleTag(brand, selectedBrands, setSelectedBrands)}
                          >
                            <Text
                              style={[
                                styles.tagText,
                                selectedBrands.includes(brand) && styles.tagTextSelected,
                              ]}
                            >
                              {brand}
                            </Text>
                          </TouchableOpacity>
                        ))}
                        {/* Custom brands added by user */}
                        {selectedBrands.filter((b: string) => !BRAND_OPTIONS.includes(b)).map((brand: string) => (
                          <TouchableOpacity
                            key={brand}
                            style={[styles.tagItem, styles.tagItemSelected]}
                            onPress={() => toggleTag(brand, selectedBrands, setSelectedBrands)}
                          >
                            <Text style={[styles.tagText, styles.tagTextSelected]}>{brand}</Text>
                          </TouchableOpacity>
                        ))}
                        <TouchableOpacity
                          style={styles.addTagButton}
                          onPress={() => {
                            setShowBrandInput(true);
                            setTimeout(() => brandInputRef.current?.focus(), 100);
                          }}
                        >
                          <Text style={{ fontSize: 11, color: theme.colors.gray400 }}>Add+</Text>
                        </TouchableOpacity>
                      </View>
                      {showBrandInput && (
                        <View style={styles.inputWithAddContainer}>
                          <Input
                            ref={brandInputRef}
                            placeholder={t('main.profile.updateProfile.placeholders.brands')}
                            value={brandInput}
                            onChangeText={setBrandInput}
                            maxLength={30}
                            validationType="alphanumeric"
                            onSubmitEditing={() => handleAddTag(brandInput, selectedBrands, setSelectedBrands, () => {
                              setBrandInput('');
                              setShowBrandInput(false);
                            })}
                            returnKeyType="done"
                            wrapperStyle={styles.inputWithAddWrapper}
                          />
                          <TouchableOpacity
                            style={styles.inlineAddBtn}
                            onPress={() => handleAddTag(brandInput, selectedBrands, setSelectedBrands, () => {
                              setBrandInput('');
                              setShowBrandInput(false);
                            })}
                          >
                            <Text style={styles.inlineAddBtnText}>{t('common.add', 'Add')}</Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>

                    <View style={styles.formGroup}>
                      {renderLabel(t('main.profile.updateProfile.availability'))}
                      <View style={styles.radioGroup}>
                        <TouchableOpacity
                          style={styles.radioItem}
                          onPress={() => setAvailability('available')}
                        >
                          <View
                            style={[
                              styles.radioCircle,
                              availability === 'available' && styles.radioCircleSelected,
                            ]}
                          >
                            {availability === 'available' && <View style={styles.radioInner} />}
                          </View>
                          <Text style={styles.radioLabel}>{t('main.profile.updateProfile.available')}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.radioItem}
                          onPress={() => setAvailability('unavailable')}
                        >
                          <View
                            style={[
                              styles.radioCircle,
                              availability === 'unavailable' && styles.radioCircleSelected,
                            ]}
                          >
                            {availability === 'unavailable' && <View style={styles.radioInner} />}
                          </View>
                          <Text style={styles.radioLabel}>{t('main.profile.updateProfile.notAvailable')}</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </>
                ) : (
                  <>
                    <View style={styles.formGroup}>
                      {renderLabel(t('main.profile.updateProfile.gstNumber'))}
                      <Input
                        placeholder={t('main.profile.updateProfile.placeholders.gstNumber')}
                        value={gstNumber}
                        onChangeText={setGstNumber}
                        maxLength={15}
                        validationType="alphanumeric"
                      />
                    </View>

                    <View style={styles.formGroup}>
                      {renderLabel(t('main.profile.updateProfile.availability'))}
                      <View style={styles.radioGroup}>
                        <TouchableOpacity
                          style={styles.radioItem}
                          onPress={() => setAvailability('available')}
                        >
                          <View
                            style={[
                              styles.radioCircle,
                              availability === 'available' && styles.radioCircleSelected,
                            ]}
                          >
                            {availability === 'available' && <View style={styles.radioInner} />}
                          </View>
                          <Text style={styles.radioLabel}>{t('main.profile.updateProfile.available')}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.radioItem}
                          onPress={() => setAvailability('unavailable')}
                        >
                          <View
                            style={[
                              styles.radioCircle,
                              availability === 'unavailable' && styles.radioCircleSelected,
                            ]}
                          >
                            {availability === 'unavailable' && <View style={styles.radioInner} />}
                          </View>
                          <Text style={styles.radioLabel}>{t('main.profile.updateProfile.notAvailable')}</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </>
                )}
              </View>

              {/* Contact Details Card */}
              <View style={styles.sectionCard}>
                <View style={styles.sectionHeader}>
                  <UserStarIcon size={18} color={theme.colors.AzureBlue} />
                  <Text style={styles.sectionTitle}>{t('main.profile.updateProfile.contactDetails')}</Text>
                </View>

                <View style={styles.formGroup}>
                  {renderLabel(t('main.profile.updateProfile.phone'))}
                  <Input
                    placeholder={t('main.profile.updateProfile.placeholders.phone')}
                    value={phone}
                    onChangeText={(text) => setPhone(cleanPhoneNumber(text))}
                    keyboardType="phone-pad"
                    editable={false}
                    maxLength={10}
                    validationType="phone"
                    containerStyle={{ backgroundColor: theme.colors.backgroundTertiary }}
                    style={{ color: theme.colors.gray500 }}
                  />
                </View>

                <View style={styles.formGroup}>
                  {renderLabel(t('main.profile.updateProfile.alternatePhone'), true)}
                  <Input
                    placeholder={t('main.profile.updateProfile.placeholders.alternatePhone')}
                    value={altPhone}
                    onChangeText={(text) => setAltPhone(cleanPhoneNumber(text))}
                    keyboardType="phone-pad"
                    maxLength={10}
                    validationType="phone"
                  />
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Dual Footer Buttons */}
          <ScreenFooter>
            <View style={styles.footer}>
              <Button
                title={updateProfileDetails.isPending ? t('common.saving', 'Saving...') : t('main.profile.updateProfile.save')}
                onPress={handleSave}
                style={styles.saveButton}
                disabled={uploadPhoto.isPending || updateProfileDetails.isPending || !isFormValid}
                loading={updateProfileDetails.isPending}
              />
              <Button
                title={t('main.profile.updateProfile.cancel')}
                onPress={() => navigation.goBack()}
                style={styles.cancelButton}
                textStyle={styles.cancelButtonText}
                disabled={uploadPhoto.isPending || updateProfileDetails.isPending}
              />
            </View>
          </ScreenFooter>
        </KeyboardAvoidingView>
      </View>
    </ScreenWrapper>
  );
};

export default UpdateProfileScreen;
