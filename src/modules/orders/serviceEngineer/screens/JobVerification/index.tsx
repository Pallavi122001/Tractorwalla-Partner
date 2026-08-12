import React, { useState, useCallback } from 'react';
import { ScrollView, TouchableOpacity, Image, TextInput, Alert, Platform, PermissionsAndroid, Keyboard, BackHandler } from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import {
  View,
  Text,
  ScreenWrapper,
  SecondaryHeader,
  Button,
  GlobalBottomSheet,
  OTPInput,
  KeyboardWrapper,
} from '@components';
import { useTheme, useThemedStyles } from '@theme';
import { useTranslation } from 'react-i18next';
import { useFocusEffect } from '@react-navigation/native';
import { validateImage } from '@utils/imageValidation';
import { getAbsoluteUrl } from '@utils/urlHelper';
import { createStyles } from './styles';
import { SucessIcon, CameraIcon, GalleryIcon, StarIcon, CloseIcon } from '@assets/icons';
import { useUploadJobImages, useCompleteJob, useRateCustomer, useEngineerJobImages, useDeleteJobImages } from '@hooks';

const JobVerification = ({ navigation, route }: any) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const bookingId = route?.params?.bookingId;

  const [step, setStep] = useState<'upload' | 'rate'>('upload');
  const [showOtp, setShowOtp] = useState(false);
  const [otp, setOtp] = useState('');

  const [rating, setRating] = useState(0);
  const ratingLabels = [
    t('main.review.labels.poor', 'Poor'),
    t('main.review.labels.fair', 'Fair'),
    t('main.review.labels.average', 'Average'),
    t('main.review.labels.good', 'Good'),
    t('main.review.labels.excellent', 'Excellent')
  ];
  const [showSuccess, setShowSuccess] = useState(false);
  const [notes, setNotes] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (step === 'rate' || showSuccess) {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Main' }],
          });
          return true;
        }
        return false;
      };

      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => subscription.remove();
    }, [step, showSuccess, navigation])
  );

  const uploadImagesMutation = useUploadJobImages();
  const deleteImagesMutation = useDeleteJobImages();
  const completeJobMutation = useCompleteJob();
  const rateCustomerMutation = useRateCustomer();

  const { data: jobImagesData, refetch: refetchImages } = useEngineerJobImages(bookingId, !!bookingId);
  let serverPhotos: any[] = [];
  if (Array.isArray(jobImagesData)) {
    serverPhotos = jobImagesData;
  } else if (jobImagesData?.images) {
    serverPhotos = jobImagesData.images;
  } else if (jobImagesData?.remainingImages) {
    serverPhotos = jobImagesData.remainingImages;
  } else if (jobImagesData?.result) {
    serverPhotos = jobImagesData.result;
  }
  const totalPhotosCount = serverPhotos.length + photos.length;

  const handleRemoveServerPhoto = (imageId: string) => {
    Alert.alert(
      'Delete Image',
      'Are you sure you want to delete this image?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteImagesMutation.mutateAsync({ bookingId, imageIds: [imageId] });
              refetchImages();
            } catch (err: any) {
              Alert.alert('Error', err?.message || 'Failed to delete image.');
            }
          }
        }
      ]
    );
  };

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'App needs camera permission to take photos of work.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        return false;
      }
    }
    return true;
  };

  const handleTakePhoto = async () => {
    if (totalPhotosCount >= 5) {
      Alert.alert('Limit Reached', 'You can upload a maximum of 5 photos.');
      return;
    }

    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Camera permission is required to take photos.');
      return;
    }

    launchCamera(
      {
        mediaType: 'photo',
        quality: 0.8,
        saveToPhotos: true,
      },
      (response) => {
        if (response.assets && response.assets.length > 0) {
          const asset = response.assets[0];
          if (validateImage(asset) && asset.uri) {
            setPhotos(prev => [...prev, asset.uri!]);
          }
        }
      }
    );
  };

  const handleUploadGallery = () => {
    if (totalPhotosCount >= 5) {
      Alert.alert('Limit Reached', 'You can upload a maximum of 5 photos.');
      return;
    }

    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        selectionLimit: 5 - totalPhotosCount,
      },
      (response) => {
        if (response.assets) {
          const validUris = response.assets
            .filter(validateImage)
            .map(asset => asset.uri!)
            .filter(Boolean);
          if (validUris.length > 0) {
            setPhotos(prev => [...prev, ...validUris].slice(0, 5 - serverPhotos.length));
          }
        }
      }
    );
  };

  const handleRemovePhoto = (indexToRemove: number) => {
    setPhotos(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleChangePhoto = (indexToChange: number) => {
    Alert.alert(
      'Change Photo',
      'Select source',
      [
        {
          text: 'Take Photo',
          onPress: async () => {
            const hasPermission = await requestCameraPermission();
            if (!hasPermission) {
              Alert.alert('Permission Denied', 'Camera permission is required.');
              return;
            }
            launchCamera(
              { mediaType: 'photo', quality: 0.8, saveToPhotos: true },
              (response) => {
                if (response.assets && response.assets.length > 0) {
                  const asset = response.assets[0];
                  if (validateImage(asset) && asset.uri) {
                    setPhotos(prev => {
                      const newPhotos = [...prev];
                      newPhotos[indexToChange] = asset.uri!;
                      return newPhotos;
                    });
                  }
                }
              }
            );
          }
        },
        {
          text: 'Choose from Gallery',
          onPress: () => {
            launchImageLibrary(
              { mediaType: 'photo', quality: 0.8, selectionLimit: 1 },
              (response) => {
                if (response.assets && response.assets.length > 0) {
                  const asset = response.assets[0];
                  if (validateImage(asset) && asset.uri) {
                    setPhotos(prev => {
                      const newPhotos = [...prev];
                      newPhotos[indexToChange] = asset.uri!;
                      return newPhotos;
                    });
                  }
                }
              }
            );
          }
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const handleContinueToOtp = async () => {
    if (totalPhotosCount < 1) {
      Alert.alert('Upload Required', 'Please upload at least 1 photo.');
      return;
    }
    if (totalPhotosCount > 5) {
      Alert.alert('Limit Exceeded', 'You can upload a maximum of 5 photos.');
      return;
    }

    if (!bookingId) {
      Alert.alert('Error', 'Booking ID is missing.');
      return;
    }

    try {
      if (photos.length > 0) {
        const formData = new FormData();
        photos.forEach((uri, index) => {
          const filename = uri.split('/').pop() || `image_${index}.jpg`;
          formData.append('images', {
            uri,
            name: filename,
            type: 'image/jpeg',
          } as any);
        });

        // 1. Upload Images
        await uploadImagesMutation.mutateAsync({ bookingId, formData });
        setPhotos([]);
        await refetchImages();
      }

      // If success, show OTP modal
      setShowOtp(true);
    } catch (err: any) {
      console.error('Image upload failed:', err);
      Alert.alert('Error', err?.message || 'Failed to upload images. Please try again.');
    }
  };

  const handleVerifyAndComplete = async () => {
    if (!otp || otp.length < 6) {
      Alert.alert('Error', 'Please enter a valid 6-digit OTP.');
      return;
    }
    Keyboard.dismiss();

    if (!bookingId) {
      Alert.alert('Error', 'Booking ID is missing.');
      return;
    }

    try {
      // 2. Complete Job
      await completeJobMutation.mutateAsync({ bookingId, otpJobCompletion: otp });

      // If succeed:
      setShowOtp(false);
      setStep('rate');
    } catch (err: any) {
      console.error('Job completion failed:', err);
      Alert.alert('Error', err?.message || 'Failed to complete job. Please try again.');
    }
  };

  const handleSubmitReview = async () => {
    if (bookingId) {
      try {
        await rateCustomerMutation.mutateAsync({
          bookingId,
          rating: rating > 0 ? rating : undefined,
          feedback: notes,
        });
        setShowSuccess(true);
      } catch (err: any) {
        console.error('Rate customer failed:', err);
        Alert.alert('Error', err?.message || 'Failed to submit review.');
      }
    } else {
      setShowSuccess(true);
    }
  };

  const handleGoToHome = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Main' }],
    });
  };

  return (
    <ScreenWrapper>
      <SecondaryHeader
        title={step === 'upload' ? 'Upload Images' : 'Submit Review'}
        onBack={() => {
          if (step === 'rate') {
            navigation.reset({
              index: 0,
              routes: [{ name: 'Main' }],
            });
          } else {
            navigation.goBack();
          }
        }}
      />

      <KeyboardWrapper contentContainerStyle={styles.scrollContent}>
        {step === 'upload' && (
          <View style={styles.section}>
            <Text variant="semiBold" size={14} color={theme.colors.textPrimary}>Upload photos of completed work</Text>
            <Text size={12} color={theme.colors.gray500} style={styles.subtitle}>Add clear repair photos for service proof and customer trust (Max 5 photos)</Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photoGrid}>
              {serverPhotos.map((item: any, idx: number) => (
                <View key={`server_${item._id || idx}`} style={styles.photoWrapper}>
                  <Image source={{ uri: getAbsoluteUrl(item.url) }} style={styles.photo} />
                  <TouchableOpacity style={styles.removeBtn} onPress={() => handleRemoveServerPhoto(item._id)}>
                    <CloseIcon size={12} color={theme.colors.white} />
                  </TouchableOpacity>
                </View>
              ))}
              {photos.map((uri, idx) => (
                <View key={`local_${idx}`} style={styles.photoWrapper}>
                  <TouchableOpacity onPress={() => handleChangePhoto(idx)}>
                    <Image source={{ uri }} style={styles.photo} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.removeBtn} onPress={() => handleRemovePhoto(idx)}>
                    <CloseIcon size={12} color={theme.colors.white} />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>

            <View style={styles.uploadRow}>
              <TouchableOpacity style={[styles.uploadBtn, { flexDirection: 'row', gap: 6 }]} onPress={handleTakePhoto}>
                <CameraIcon size={16} color={theme.colors.AzureBlue} />
                <Text size={12} color={theme.colors.AzureBlue} variant="medium">Take Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.uploadBtn, { flexDirection: 'row', gap: 6 }]} onPress={handleUploadGallery}>
                <GalleryIcon size={16} color={theme.colors.AzureBlue} />
                <Text size={12} color={theme.colors.AzureBlue} variant="medium">Upload from Gallery</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {step === 'rate' && (
          <>
            {/* Rating Section */}
            <View style={styles.section}>
              <Text variant="semiBold" size={14} color={theme.colors.textPrimary}>Rate Customer</Text>
              <Text size={12} color={theme.colors.gray500} style={styles.subtitle}>Your feedback helps improve trust and future service quality</Text>

              <Text size={13} variant="medium" color={theme.colors.textPrimary} align="center" style={styles.rateText}>
                How was your experience with this customer?
                {rating > 0 && (
                  <Text style={{ color: theme.colors.DeepGreen, fontWeight: 'bold' }}>
                    {' '}{ratingLabels[rating - 1]}
                  </Text>
                )}
              </Text>

              <View style={styles.starsRow}>
                {[1, 2, 3, 4, 5].map(star => (
                  <TouchableOpacity key={star} onPress={() => setRating(star)}>
                    <Text style={[
                      styles.star,
                      { color: star <= rating ? theme.colors.GoldenYellow : theme.colors.gray300 }
                    ]}>
                      ★
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Notes Section */}
            <View style={styles.section}>
              <View style={styles.notesContainer}>
                <Text size={12} color={theme.colors.gray500} style={styles.notesLabel}>Add Notes (Optional)</Text>
                <TextInput
                  style={styles.notesInput}
                  placeholder="Share any helpful feedback"
                  placeholderTextColor={theme.colors.gray400}
                  multiline
                  value={notes}
                  onChangeText={(text) => setNotes(text.replace(/[^\w\s.,?!\'"@&\-]/gi, ''))}
                  maxLength={250}
                />
              </View>
            </View>
          </>
        )}
      </KeyboardWrapper>

      <View style={styles.footer}>
        {step === 'upload' ? (
          <Button
            title={uploadImagesMutation.isPending ? t('common.saving', 'Saving...') : "Continue"}
            onPress={handleContinueToOtp}
            loading={uploadImagesMutation.isPending}
          />
        ) : (
          <>
            <Button
              title={rateCustomerMutation.isPending ? t('common.submitting', 'Submitting...') : "Submit Review"}
              onPress={handleSubmitReview}
              loading={rateCustomerMutation.isPending}
            />
            <TouchableOpacity onPress={handleGoToHome} style={{ marginTop: 16 }}>
              <Text align="center" variant="medium" size={14} color={theme.colors.AzureBlue}>
                Go to Home
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Verify Completion OTP Modal */}
      <GlobalBottomSheet
        visible={showOtp}
        onClose={() => {
          if (!completeJobMutation.isPending) {
            Keyboard.dismiss();
            setShowOtp(false);
          }
        }}
        title="Verify Completion"
      >
        <View style={styles.otpContainer}>
          <Text size={14} color={theme.colors.gray500} align="center" style={styles.otpSubtitle}>
            Enter OTP shared by customer
          </Text>
          <OTPInput
            length={6}
            onComplete={(code) => setOtp(code)}
          />
          <Text size={12} align="center" color={theme.colors.gray500} style={styles.resendText}>
            OTP sent to Customer's phone
          </Text>
          {/* <TouchableOpacity>
            <Text size={12} variant="medium" color={theme.colors.AzureBlue} align="center">
              Resend code in 00:58
            </Text>
          </TouchableOpacity> */}
          <Button
            title={completeJobMutation.isPending ? t('common.completing', 'Completing...') : "Verify & Job Complete"}
            loading={completeJobMutation.isPending}
            disabled={!otp || otp.length < 6 || completeJobMutation.isPending}
            onPress={handleVerifyAndComplete}
            style={styles.verifyBtn}
          />
        </View>
      </GlobalBottomSheet>

      {/* Success Modal */}
      <GlobalBottomSheet
        visible={showSuccess}
        onClose={() => setShowSuccess(false)}
      >
        <View style={styles.successContainer}>
          <Text variant="bold" size={18} align="center" style={styles.successTitle}>
            Job Completed Successfully!
          </Text>
          <View style={styles.successIconWrapper}>
            <SucessIcon size={80} color={theme.colors.DeepGreen} />
          </View>
          {/* We might not know exact earnings added here if API doesn't return it, but keeping UI as per Figma */}
          <Text size={16} variant="medium" align="center" color={theme.colors.textPrimary}>
            <Text color={theme.colors.DeepGreen} variant="bold">Job Finished</Text> successfully!
          </Text>

          <View style={styles.successFooter}>
            <Button
              title="← Back to Home"
              onPress={() => {
                setShowSuccess(false);
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'Main' }],
                });
              }}
              variant="outline"
              style={[styles.backHomeBtn, { width: 'auto', borderWidth: 1, borderColor: theme.colors.gray300 }]}
              textStyle={{ color: theme.colors.textPrimary }}
            />
            <Button
              title="View Earnings"
              onPress={() => {
                setShowSuccess(false);
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'Main', params: { screen: 'Wallet' } }],
                });
              }}
              style={styles.viewEarningsBtn}
            />
          </View>
        </View>
      </GlobalBottomSheet>
    </ScreenWrapper>
  );
};

export default JobVerification;
