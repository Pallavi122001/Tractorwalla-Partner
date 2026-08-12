import { Alert } from 'react-native';
import { Asset } from 'react-native-image-picker';

export const validateImage = (asset: Asset): boolean => {
  if (!asset) return false;

  const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
  const maxSize = 1 * 1024 * 1024; // 1 MB in bytes

  if (asset.type && !validTypes.includes(asset.type.toLowerCase())) {
    Alert.alert('Invalid Format', 'Only JPEG, JPG, and PNG formats are allowed.');
    return false;
  }
  
  if (asset.fileSize && asset.fileSize > maxSize) {
    Alert.alert('File too large', 'Image size must be less than 1MB.');
    return false;
  }

  // Fallback check based on filename if type is missing or undefined
  if (asset.fileName) {
    const extension = asset.fileName.split('.').pop()?.toLowerCase();
    if (extension && !['jpeg', 'jpg', 'png'].includes(extension)) {
      Alert.alert('Invalid Format', 'Only JPEG, JPG, and PNG formats are allowed.');
      return false;
    }
  }

  return true;
};
