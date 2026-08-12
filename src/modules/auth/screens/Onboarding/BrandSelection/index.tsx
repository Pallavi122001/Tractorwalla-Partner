import React, { useState } from 'react';
import { Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme, useThemedStyles } from '@theme';
import {
  View,
  Text,
  Button,
  ScreenWrapper,
  AuthHeader,
  TouchableOpacity,
  SearchInput,
  KeyboardWrapper,
  ScreenFooter,
  Input,
} from '@components';
import { useSnackbarStore } from '@store/useSnackbarStore';
import { getErrorMessage, getSuccessMessage } from '@utils/error';
import { useSupplierBrands, useSupplierStep2, useSupplierOnboardingStatus } from '@hooks';
import { getAbsoluteUrl } from '@utils/urlHelper';
import StepIndicator from '../components/StepIndicator';
import { createStyles } from './styles';
import { CheckIcon } from '@assets/icons';
import {
  OthersImage,
} from '@images';

const BrandSelection = ({ navigation, route }: any) => {
  const { role } = route.params;
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const [selectedBrandIds, setSelectedBrandIds] = useState<string[]>([]);
  const [customBrands, setCustomBrands] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [showOthersModal, setShowOthersModal] = useState(false);
  const [otherBrand, setOtherBrand] = useState('');

  const showSnackbar = useSnackbarStore(state => state.showSnackbar);
  const { data: onboardingStatus } = useSupplierOnboardingStatus(role === 'supplier');
  const { data: brandsData, isLoading: isBrandsLoading } = useSupplierBrands();
  const step2Mutation = useSupplierStep2();

  const apiBrands = brandsData?.brands || [];

  // Prefill previously selected brands and custom brands from backend onboarding status
  React.useEffect(() => {
    if (onboardingStatus?.supplier?.brands && apiBrands.length > 0) {
      const apiBrandIds = apiBrands.map((b: any) => b._id || b.id).filter(Boolean);

      const standardIds: string[] = [];
      const customNames: string[] = [];

      onboardingStatus.supplier.brands.forEach((b: any) => {
        const id = b.brand?._id || b.brand || b._id || b.id;
        if (id && apiBrandIds.includes(id)) {
          standardIds.push(id);
        } else {
          const name = b.customBrandName || b.brand?.name || b.name;
          if (name && name !== 'Others') {
            customNames.push(name);
          }
        }
      });

      setSelectedBrandIds(standardIds);
      setCustomBrands(customNames);
    }
  }, [onboardingStatus, apiBrands]);

  const brandList = React.useMemo(() => {
    const list: any[] = apiBrands.map((b: any) => {
      return {
        _id: b._id,
        name: b.name,
        logoUrl: b.logoUrl,
      };
    });
    // Add "Others" option at the end if not present and brands have finished loading
    if (!isBrandsLoading && !list.some((b: any) => b.name === 'Others')) {
      list.push({
        _id: 'others',
        name: 'Others',
        Icon: OthersImage,
      });
    }
    return list;
  }, [apiBrands, isBrandsLoading]);

  const toggleBrand = (brandId: string, brandName: string) => {
    if (brandName === 'Others') {
      setShowOthersModal(true);
      return;
    }
    if (selectedBrandIds.includes(brandId)) {
      setSelectedBrandIds(selectedBrandIds.filter(id => id !== brandId));
    } else {
      setSelectedBrandIds([...selectedBrandIds, brandId]);
    }
  };

  const handleAddOtherBrand = () => {
    const trimmed = otherBrand.trim();
    if (trimmed) {
      if (!customBrands.includes(trimmed)) {
        setCustomBrands([...customBrands, trimmed]);
      }
      setOtherBrand('');
      setShowOthersModal(false);
      showSnackbar({
        type: 'success',
        title: 'Brand Added',
        description: `Custom brand "${trimmed}" added successfully.`,
      });
    }
  };

  const handleContinue = () => {
    if (selectedBrandIds.length === 0 && customBrands.length === 0) {
      showSnackbar({
        type: 'error',
        title: 'Validation Error',
        description: 'Please select at least one brand',
      });
      return;
    }

    // Format the payload using the new requested structure: { brands: [ { brand: id }, { customBrandName: name } ] }
    const brandsPayload = [
      ...selectedBrandIds.map(id => ({ brand: id })),
      ...customBrands.map(name => ({ customBrandName: name })),
    ];

    step2Mutation.mutate({
      brands: brandsPayload,
    }, {
      onSuccess: (data: any) => {
        showSnackbar({
          type: 'success',
          title: 'Success',
          description: getSuccessMessage(data, 'Dealership brands saved successfully'),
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

  // Filter brands based on search
  const filteredBrands = brandList.filter((b: any) => b.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <ScreenWrapper withBottomInset={false}>
      <View style={styles.container}>
        <AuthHeader onBack={() => navigation.goBack()} />
        <KeyboardWrapper contentContainerStyle={styles.scrollContent}>
          <StepIndicator currentStep={2} totalSteps={3} />

          <Text variant="bold" size={20} style={styles.title}>
            {t('auth.onboarding.supplier.step2.title', 'Select Your Dealership Brand')}
          </Text>
          <Text color={theme.colors.gray500} size={13} style={styles.subtitle}>
            {t('auth.onboarding.supplier.step2.subtitle', 'Choose the tractor brands and spare parts your shop deals in')}
          </Text>

          <SearchInput
            placeholder="Search by Brand"
            value={search}
            onChangeText={setSearch}
            containerStyle={styles.search}
          />

          <View style={styles.grid}>
            {filteredBrands.map((brand: any, index: number) => {
              const isSelected = brand.name === 'Others' ? showOthersModal : selectedBrandIds.includes(brand._id);
              return (
                <TouchableOpacity
                  key={`${brand.name}-${index}`}
                  style={[
                    styles.brandItem,
                    isSelected && styles.brandSelected,
                  ]}
                  onPress={() => toggleBrand(brand._id, brand.name)}
                >
                  {isSelected && (
                    <View style={styles.checkBadge}>
                      <CheckIcon size={9} color={theme.colors.white} />
                    </View>
                  )}
                  <View style={styles.iconContainer}>
                    {brand.name === 'Others' && brand.Icon ? (
                      <brand.Icon size={24} />
                    ) : brand.logoUrl ? (
                      <Image 
                        source={{ uri: getAbsoluteUrl(brand.logoUrl) }} 
                        style={{ width: '100%', height: '100%' }} 
                        resizeMode="contain" 
                      />
                    ) : (
                      <OthersImage size={40} />
                    )}
                  </View>
                  <Text size={11} align="center" numberOfLines={1} style={styles.brandName}>{brand.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {customBrands.length > 0 && (
            <View style={styles.customBrandsContainer}>
              <Text size={13} variant="semiBold" style={styles.customBrandsTitle}>
                {t('auth.onboarding.supplier.step2.customBrands', 'Custom Brands Added:')}
              </Text>
              <View style={styles.customBrandsList}>
                {customBrands.map((name, index) => (
                  <View key={`${name}-${index}`} style={styles.customBrandChip}>
                    <Text size={12} color={theme.colors.brandGreen} variant="medium">{name}</Text>
                    <TouchableOpacity
                      onPress={() => setCustomBrands(customBrands.filter(cb => cb !== name))}
                      style={styles.customBrandRemove}
                    >
                      <Text size={12} color={theme.colors.brandGreen} variant="bold" style={{ marginLeft: 6 }}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </View>
          )}

        </KeyboardWrapper>

        {showOthersModal && (
          <TouchableOpacity 
            style={styles.modalOverlay} 
            activeOpacity={1} 
            onPress={() => {
              setShowOthersModal(false);
              setOtherBrand('');
            }}
          >
            <TouchableOpacity 
              activeOpacity={1} 
              onPress={() => {}} 
              style={styles.modalContainer}
            >
              <Text variant="bold" size={18} style={styles.modalTitle}>
                {t('auth.onboarding.supplier.step2.othersModalTitle', 'Add Dealership Brand')}
              </Text>
              <Text color={theme.colors.gray500} size={13} style={styles.modalSubtitle}>
                {t('auth.onboarding.supplier.step2.othersModalSubtitle', 'Add the tractor brands and spare parts your shop deals in')}
              </Text>

              <Input
                placeholder="Enter brand name"
                value={otherBrand}
                onChangeText={setOtherBrand}
                containerStyle={styles.modalInput}
                maxLength={30}
                validationType="alphanumeric"
              />

              <Button
                title={t('common.continue')}
                onPress={handleAddOtherBrand}
                disabled={!otherBrand.trim()}
              />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      </View>
      <ScreenFooter>
        <Button
          title={step2Mutation.isPending ? t('common.saving', 'Saving...') : t('common.continue')}
          onPress={handleContinue}
          style={styles.button}
          loading={step2Mutation.isPending}
          disabled={step2Mutation.isPending || isBrandsLoading || (selectedBrandIds.length === 0 && customBrands.length === 0)}
        />
      </ScreenFooter>
    </ScreenWrapper>
  );
};

export default BrandSelection;
