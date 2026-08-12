import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { useNetworkStore } from '@store/useNetworkStore';

const WifiOfflineIcon = () => (
  <Svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 18C12.5523 18 13 17.5523 13 17C13 16.4477 12.5523 16 12 16C11.4477 16 11 16.4477 11 17C11 17.5523 11.4477 18 12 18Z"
      fill="#FFFFFF"
    />
    <Path
      d="M8.5 13.5C10.433 11.567 13.567 11.567 15.5 13.5"
      stroke="#FFFFFF"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <Path
      d="M5 10C8.866 6.13401 15.134 6.13401 19 10"
      stroke="#FFFFFF"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <Path
      d="M2 6.5C7.52285 1.97715 16.4772 1.97715 22 6.5"
      stroke="#FFFFFF"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <Circle cx="18" cy="18" r="5" fill="#D32F2F" stroke="#FFFFFF" strokeWidth="1.5" />
    <Path
      d="M16.2 16.2L19.8 19.8M19.8 16.2L16.2 19.8"
      stroke="#FFFFFF"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </Svg>
);

const WifiConnectedIcon = () => (
  <Svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 18C12.5523 18 13 17.5523 13 17C13 16.4477 12.5523 16 12 16C11.4477 16 11 16.4477 11 17C11 17.5523 11.4477 18 12 18Z"
      fill="#155724"
    />
    <Path
      d="M8.5 13.5C10.433 11.567 13.567 11.567 15.5 13.5"
      stroke="#155724"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <Path
      d="M5 10C8.866 6.13401 15.134 6.13401 19 10"
      stroke="#155724"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <Path
      d="M2 6.5C7.52285 1.97715 16.4772 1.97715 22 6.5"
      stroke="#155724"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <Circle cx="18" cy="18" r="5" fill="#28A745" stroke="#D4EDDA" strokeWidth="1.5" />
    <Path
      d="M15.8 18L17.3 19.5L20.2 16.5"
      stroke="#FFFFFF"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const NetworkStatusBanner = () => {
  const isOffline = useNetworkStore((state) => state.isOffline);
  const showReconnectedBanner = useNetworkStore((state) => state.showReconnectedBanner);

  const translateY = useRef(new Animated.Value(-40)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  const isVisible = isOffline || showReconnectedBanner;

  useEffect(() => {
    if (isVisible) {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -40,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isVisible, opacity, translateY]);

  if (!isVisible) {
    return null;
  }

  const isOfflineMode = isOffline;

  return (
    <Animated.View
      style={[
        styles.container,
        isOfflineMode ? styles.offlineContainer : styles.connectedContainer,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <View style={styles.iconContainer}>
        {isOfflineMode ? <WifiOfflineIcon /> : <WifiConnectedIcon />}
      </View>
      <Text style={[styles.text, isOfflineMode ? styles.offlineText : styles.connectedText]}>
        {isOfflineMode ? 'No internet connection' : 'You are now connected'}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 38,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    zIndex: 999,
  },
  offlineContainer: {
    backgroundColor: '#C62828',
  },
  connectedContainer: {
    backgroundColor: '#D4EDDA',
  },
  iconContainer: {
    marginRight: 10,
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
  },
  offlineText: {
    color: '#FFFFFF',
  },
  connectedText: {
    color: '#155724',
  },
});

export default NetworkStatusBanner;
