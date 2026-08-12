import React, { memo, useState, useCallback } from 'react';
import {
  View,
  StyleProp,
  ImageStyle,
  StyleSheet,
} from 'react-native';

import FastImage, {
  FastImageProps,
  Source,
} from 'react-native-fast-image';
import { ImageFalbackImage } from '@assets/images';
import Shimmer from '../Shimmer';
import { styles } from './styles';

export interface AppImageProps extends Omit<FastImageProps, 'source' | 'fallback' | 'style'> {
  source: Source | number;
  fallback?: number;
  style?: StyleProp<ImageStyle>;
  showLoader?: boolean;
}

const AppImageComponent: React.FC<AppImageProps> = ({
  source,
  fallback = ImageFalbackImage,
  style,
  showLoader = true,
  ...rest
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const onLoadEnd = useCallback(() => {
    setLoading(false);
  }, []);

  const onError = useCallback(() => {
    setError(true);
    setLoading(false);
  }, []);

  return (
    <View style={style}>
      <FastImage
        {...rest}
        source={
          error
            ? fallback
            : typeof source === 'number'
              ? source
              : {
                priority: FastImage.priority.normal,
                cache: FastImage.cacheControl.immutable,
                ...source,
              }
        }
        style={[StyleSheet.absoluteFill, style] as any}
        onLoadEnd={onLoadEnd}
        onError={onError}
        resizeMode={FastImage.resizeMode.cover}
      />

      {loading && showLoader && (
        <View style={StyleSheet.absoluteFill}>
          <Shimmer width="100%" height="100%" borderRadius={0} style={StyleSheet.absoluteFill} />
        </View>
      )}
    </View>
  );
};

const areEqual = (prev: AppImageProps, next: AppImageProps) => {
  return (
    prev.source === next.source &&
    prev.style === next.style &&
    prev.fallback === next.fallback
  );
};

const AppImage = memo(AppImageComponent, areEqual);

export default AppImage;
