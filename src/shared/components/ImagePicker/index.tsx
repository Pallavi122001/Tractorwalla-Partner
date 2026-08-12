import React from 'react';
import { Image, Platform, PermissionsAndroid, Alert } from 'react-native';
import { launchImageLibrary, PhotoQuality } from 'react-native-image-picker';
import { validateImage } from '@utils/imageValidation';
import { useTheme, AppTheme } from '@theme';
import { CloseIcon, CameraIcon } from '@assets/icons';
import View from '../View';
import TouchableOpacity from '../TouchableOpacity';
import Text from '../Text';
import { createStyles } from './styles';

export interface ImagePickerProps {
  photos: string[];
  onPhotosChange: (photos: string[]) => void;
  label?: string;
  maxPhotos?: number;
  quality?: PhotoQuality;
}

// ── Android permission helper ──────────────────────────────────────────────
// Handles both Android 13+ (READ_MEDIA_IMAGES) and older (READ_EXTERNAL_STORAGE).
// iOS: react-native-image-picker shows its own system permission dialog — no code needed here.
const requestAndroidPermission = async (): Promise<boolean> => {
  try {
    const permission =
      Number(Platform.Version) >= 33
        ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
        : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;

    const alreadyGranted = await PermissionsAndroid.check(permission);
    if (alreadyGranted) return true;

    const result = await PermissionsAndroid.request(permission, {
      title: 'Photo Access Required',
      message: 'This app needs access to your photos to upload images.',
      buttonPositive: 'Allow',
      buttonNegative: 'Deny',
    });

    if (result === PermissionsAndroid.RESULTS.GRANTED) return true;

    if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
      Alert.alert(
        'Permission Denied',
        'Photo access was permanently denied. Please enable it from\nSettings > App > Permissions > Photos.',
        [{ text: 'OK' }],
      );
    }

    return false;
  } catch {
    return false;
  }
};
// ──────────────────────────────────────────────────────────────────────────

const ImagePickerComponent: React.FC<ImagePickerProps> = ({
  photos,
  onPhotosChange,
  label = 'Add photo',
  maxPhotos = 5,
  quality = 0.8,
}) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  const pickImage = async () => {
    const remaining = maxPhotos - photos.length;
    if (remaining <= 0) return;

    // Android: request permission explicitly before opening picker
    if (Platform.OS === 'android') {
      const granted = await requestAndroidPermission();
      if (!granted) return;
    }

    launchImageLibrary(
      { mediaType: 'photo', quality, selectionLimit: remaining },
      (response) => {
        // iOS: user denied permission in the system dialog shown by picker
        if (response.errorCode === 'permission') {
          Alert.alert(
            'Permission Denied',
            'Please allow photo access in\nSettings > Privacy & Security > Photos.',
            [{ text: 'OK' }],
          );
          return;
        }

        if (!response.didCancel && !response.errorCode && response.assets) {
          const validUris = response.assets
            .filter(validateImage)
            .map((a) => a.uri)
            .filter(Boolean) as string[];
          if (validUris.length > 0) {
            onPhotosChange([...photos, ...validUris].slice(0, maxPhotos));
          }
        }
      },
    );
  };

  const removePhoto = (index: number) => {
    onPhotosChange(photos.filter((_, i) => i !== index));
  };

  return (
    <View>
      <TouchableOpacity style={styles.labelRow} onPress={pickImage}>
        <CameraIcon size={20} color={theme.colors.gray700} />
        <Text style={styles.label}>{label}</Text>
      </TouchableOpacity>

      {photos.length > 0 && (
        <View style={styles.photosRow}>
          {photos.map((uri, index) => (
            <View key={index} style={styles.photoBox}>
              <Image source={{ uri }} style={styles.photoImage} />
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => removePhoto(index)}
              >
                <CloseIcon size={11} color={theme.colors.white} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};



export default ImagePickerComponent;