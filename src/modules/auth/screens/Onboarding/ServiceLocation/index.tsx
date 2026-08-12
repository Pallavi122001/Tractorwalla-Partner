import React, { useState, useRef, useCallback, useEffect } from 'react';
import { ActivityIndicator, Alert, StyleSheet } from 'react-native';
import MapView, { Region, PROVIDER_DEFAULT } from 'react-native-maps';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@theme';
import {
  View,
  Text,
  Button,
  ScreenWrapper,
  AuthHeader,
  TouchableOpacity,
  ScreenFooter,
  KeyboardWrapper,
  SearchInput,
} from '@components';
import StepIndicator from '../components/StepIndicator';
import { createStyles } from './styles';
import { LocationIcon } from '@assets/icons';
import {
  getCurrentLocation,
  reverseGeocodeLocation,
  requestLocationPermission as requestLocation,
  searchLocationByQuery,
  LocationData,
} from '@utils/locationHelper';
import { useSnackbarStore } from '@store/useSnackbarStore';
import { getErrorMessage, getSuccessMessage } from '@utils/error';
import { useAuthStore } from '@store/useAuthStore';
import { useUpdateEngineerLocation, useSupplierStep3 } from '@hooks';

// Default map view region ONLY for initial map container rendering (e.g. Center India)
const DEFAULT_MAP_VIEW_REGION: Region = {
  latitude: 23.2599,
  longitude: 77.4126,
  latitudeDelta: 5.0,
  longitudeDelta: 5.0,
};

const DEBOUNCE_MS = 350;

const ServiceLocation = ({ navigation, route }: any) => {
  const { role } = route.params;
  const { theme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(theme);

  const isSupplier = role === 'supplier';

  const mapRef = useRef<MapView>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);
  const lastCoord = useRef({ lat: 0, lng: 0 });
  const abortRef = useRef<AbortController | null>(null);

  const showSnackbar = useSnackbarStore(state => state.showSnackbar);
  const updateUser = useAuthStore(state => state.updateUser);
  const updateEngineerLocation = useUpdateEngineerLocation();
  const supplierStep3 = useSupplierStep3();

  // NO HARDCODED DEFAULT COORDINATES! Start with latitude = 0, longitude = 0
  const [currentLocation, setCurrentLocation] = useState<LocationData>({
    address: t('No location selected'),
    fullAddress: t('Tap "Use Current Location" or search/drag map to pick your location.'),
    latitude: 0,
    longitude: 0,
    city: '',
    state: '',
  });

  const [fetchingAddress, setFetchingAddress] = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userInteractedWithMap, setUserInteractedWithMap] = useState(false);

  // ─── Reverse Geocoding ──────────────────────────────────────────────────
  const reverseGeocode = useCallback(
    async (latitude: number, longitude: number) => {
      if (!latitude || !longitude || (latitude === 0 && longitude === 0)) return;

      // Skip if position barely changed
      if (
        Math.abs(lastCoord.current.lat - latitude) < 0.00008 &&
        Math.abs(lastCoord.current.lng - longitude) < 0.00008
      )
        return;

      lastCoord.current = { lat: latitude, lng: longitude };
      setFetchingAddress(true);

      try {
        const data = await reverseGeocodeLocation(latitude, longitude);
        if (data) {
          setCurrentLocation(data);
        }
      } catch (e: any) {
        console.error('Reverse Geocode Error:', e);
        setCurrentLocation({
          address: 'Location Selected',
          fullAddress: `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
          latitude,
          longitude,
          city: '',
          state: '',
        });
      } finally {
        setFetchingAddress(false);
      }
    },
    [t],
  );

  // ─── GPS Fetching ────────────────────────────────────────────────────────
  const fetchGPS = useCallback(async () => {
    try {
      setFetchingAddress(true);
      const ok = await requestLocation();
      if (!ok) {
        setFetchingAddress(false);
        showSnackbar({
          type: 'error',
          title: 'Permission Denied',
          description: 'Location permission denied. Please enable location permissions in your device settings.',
        });
        return;
      }

      const coords = await getCurrentLocation();
      if (!coords || !coords.latitude || !coords.longitude) {
        throw new Error('Could not retrieve GPS coordinates.');
      }

      const newRegion = {
        latitude: coords.latitude,
        longitude: coords.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      };

      mapRef.current?.animateToRegion(newRegion, 500);
      setUserInteractedWithMap(true);
      await reverseGeocode(coords.latitude, coords.longitude);
    } catch (error: any) {
      console.error('GPS Error:', error);
      setFetchingAddress(false);
      showSnackbar({
        type: 'error',
        title: 'Location Error',
        description: 'Unable to detect GPS location. Please search location or drag the map pin to select your location.',
      });
    }
  }, [requestLocation, reverseGeocode, showSnackbar]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        await fetchGPS();
      } catch (err) {
        console.error('Initial GPS fetch error:', err);
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, [fetchGPS]);

  // ─── Search Location by Query ─────────────────────────────────────────────
  const handleSearchLocation = async () => {
    if (!searchQuery || !searchQuery.trim()) return;

    setSearching(true);
    try {
      const coords = await searchLocationByQuery(searchQuery.trim());
      if (coords && coords.latitude && coords.longitude) {
        const newRegion = {
          latitude: coords.latitude,
          longitude: coords.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        };

        mapRef.current?.animateToRegion(newRegion, 500);
        setUserInteractedWithMap(true);
        await reverseGeocode(coords.latitude, coords.longitude);
      } else {
        showSnackbar({
          type: 'error',
          title: 'Location Not Found',
          description: 'Could not find coordinates for this address. Please enter a valid city, area, or pincode.',
        });
      }
    } catch (err: any) {
      showSnackbar({
        type: 'error',
        title: 'Search Error',
        description: 'Failed to search location. Please try again or pick on map.',
      });
    } finally {
      setSearching(false);
    }
  };

  // ─── Map Pan Handler ─────────────────────────────────────────────────────
  const handleRegionChange = useCallback(
    (r: Region) => {
      if (!userInteractedWithMap) return;

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(
        () => reverseGeocode(r.latitude, r.longitude),
        DEBOUNCE_MS,
      );
    },
    [reverseGeocode, userInteractedWithMap],
  );

  const handleContinue = () => {
    // STRICT VALIDATION: Ensure latitude and longitude are valid non-zero numbers
    if (
      !currentLocation.latitude ||
      !currentLocation.longitude ||
      currentLocation.latitude === 0 ||
      currentLocation.longitude === 0
    ) {
      showSnackbar({
        type: 'error',
        title: 'Valid Location Required',
        description: 'Please select a valid location on the map or tap "Use Current Location" before continuing.',
      });
      return;
    }

    const address =
      currentLocation.fullAddress ||
      currentLocation.address ||
      `${currentLocation.latitude}, ${currentLocation.longitude}`;

    if (isSupplier) {
      supplierStep3.mutate({
        shopAddress: address,
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
      }, {
        onSuccess: (data: any) => {
          showSnackbar({
            type: 'success',
            title: 'Onboarding Completed',
            description: getSuccessMessage(data, 'Your shop location has been successfully registered.'),
          });
          updateUser(data.supplier);
          navigation.replace('PendingApproval', { role });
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
      updateEngineerLocation.mutate({
        currentLocation: address,
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
      }, {
        onSuccess: (data: any) => {
          showSnackbar({
            type: 'success',
            title: 'Onboarding Completed',
            description: getSuccessMessage(data, 'Your service location has been successfully registered.'),
          });
          updateUser(data.serviceEngineer);
          navigation.replace('PendingApproval', { role });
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

  const isMutating = updateEngineerLocation.isPending || supplierStep3.isPending;
  const isLocationValid =
    Boolean(currentLocation.latitude) &&
    Boolean(currentLocation.longitude) &&
    currentLocation.latitude !== 0 &&
    currentLocation.longitude !== 0;

  return (
    <ScreenWrapper withBottomInset={false}>
      <View style={styles.container}>
        <AuthHeader onBack={() => navigation.goBack()} />
        <KeyboardWrapper contentContainerStyle={styles.innerContent}>
          <StepIndicator currentStep={3} totalSteps={3} />

          <Text variant="medium" size={16} style={styles.title}>
            {t(isSupplier ? 'auth.onboarding.supplier.step3.title' : 'auth.onboarding.mechanic.step3.title')}
          </Text>
          <Text color={theme.colors.gray500} size={13} style={styles.subtitle}>
            {t(isSupplier ? 'auth.onboarding.supplier.step3.subtitle' : 'auth.onboarding.mechanic.step3.subtitle')}
          </Text>

          <SearchInput
            placeholder={t('Search city, town, or area...')}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearchLocation}
            containerStyle={styles.searchInputContainer}
          />

          <View style={styles.mapContainer}>
            <MapView
              ref={mapRef}
              provider={PROVIDER_DEFAULT}
              style={StyleSheet.absoluteFill}
              initialRegion={DEFAULT_MAP_VIEW_REGION}
              onRegionChangeComplete={(r) => {
                setUserInteractedWithMap(true);
                handleRegionChange(r);
              }}
              showsUserLocation
              showsMyLocationButton={false}
              showsCompass={false}
              rotateEnabled={false}
              pitchEnabled={false}
              moveOnMarkerPress={false}
              toolbarEnabled={false}
            />

            <View pointerEvents="none" style={styles.pinAnchor}>
              <LocationIcon size={30} color={theme.colors.primaryRed} />
            </View>
          </View>

          <View style={styles.addressCard}>
            <View style={styles.addressInner}>
              <View style={styles.addressTextWrap}>
                <Text style={styles.addressTitle} numberOfLines={1}>
                  {currentLocation.address}
                </Text>
                {fetchingAddress || searching ? (
                  <View style={styles.addressLoadRow}>
                    <ActivityIndicator size="small" color={theme.colors.gray400} />
                    <Text style={styles.addressLoadText}>
                      {searching ? 'Searching location...' : 'Fetching address...'}
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.addressSubtitle} numberOfLines={2}>
                    {currentLocation.fullAddress}
                  </Text>
                )}
              </View>
            </View>

            <TouchableOpacity style={styles.currentLocationBtn} onPress={fetchGPS}>
              <LocationIcon size={12} color={theme.colors.black} style={styles.locationIcon} />
              <Text size={12} variant="semiBold" color={theme.colors.black}>Use Current Location</Text>
            </TouchableOpacity>
          </View>
        </KeyboardWrapper>
      </View>

      <ScreenFooter>
        <Button
          title={isMutating ? t('common.saving', 'Saving...') : t('common.continue')}
          onPress={handleContinue}
          style={styles.button}
          loading={isMutating}
          disabled={isMutating || fetchingAddress || searching || !isLocationValid}
        />
        <Text align="center" size={11} color={theme.colors.gray500} style={styles.footerNote}>
          * You can edit your service location later from profile settings.
        </Text>
      </ScreenFooter>
    </ScreenWrapper>
  );
};

export default ServiceLocation;
