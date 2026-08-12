import React, { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme, useThemedStyles } from '@theme';
import {
  View,
  Text,
  ScreenWrapper,
  SecondaryHeader,
  SearchableDropdown,
  Input,
  TouchableOpacity,
  Button,
  ScreenFooter,
} from '@components';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { createStyles } from './styles';
import {
  useSupplierInventoryCategories,
  useSupplierInventorySubcategories,
  useSupplierInventoryBrands,
  useSupplierInventoryBrandModels,
  useSupplierInventoryProducts,
  useSupplierAddInventoryPart,
  useSupplierMyPartDetails,
  useSupplierUpdateInventoryPart,
} from '@hooks';
import { useSnackbarStore } from '@store/useSnackbarStore';
import { getErrorMessage, getSuccessMessage } from '@utils/error';
import { queryClient } from '@api';

const AddPartScreen = ({ navigation, route }: any) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const showSnackbar = useSnackbarStore(state => state.showSnackbar);
  const editItem = route.params?.item;

  // Cascading Selection State
  const [categoryId, setCategoryId] = useState(editItem?.product?.category?._id || editItem?.category?._id || '');
  const [subcategoryId, setSubcategoryId] = useState(editItem?.product?.subcategory?._id || editItem?.subcategory?._id || '');
  const [brandId, setBrandId] = useState(editItem?.product?.brand?._id || editItem?.brand?._id || '');
  const [brandModelId, setBrandModelId] = useState(editItem?.product?.model?._id || editItem?.model?._id || '');
  const [productId, setProductId] = useState(editItem?.product?._id || editItem?.productId || '');
  const [quantity, setQuantity] = useState(editItem?.stockQuantity?.toString() || '');
  const [availability, setAvailability] = useState(
    editItem ? (editItem.stockAvailable ? 'in_stock' : 'out_of_stock') : 'in_stock'
  );

  // React Query Fetchers
  const { data: partDetailsData } = useSupplierMyPartDetails(editItem?._id, !!editItem?._id);

  const { data: categoriesData, isLoading: loadingCategories } = useSupplierInventoryCategories();
  const { data: subcategoriesData, isLoading: loadingSubcategories } = useSupplierInventorySubcategories(categoryId, !!categoryId && !editItem);
  const { data: brandsData, isLoading: loadingBrands } = useSupplierInventoryBrands();
  const { data: brandModelsData, isLoading: loadingBrandModels } = useSupplierInventoryBrandModels(brandId, !!brandId && !editItem);
  const { data: productsData, isLoading: loadingProducts } = useSupplierInventoryProducts(
    editItem
      ? undefined
      : {
          categoryId: categoryId || undefined,
          subcategoryId: subcategoryId || undefined,
          brandId: brandId || undefined,
          brandModelId: brandModelId || undefined,
        },
    !editItem
  );

  const { mutate: addPart, isPending: isAdding } = useSupplierAddInventoryPart();
  const { mutate: updatePart, isPending: isUpdating } = useSupplierUpdateInventoryPart();

  const isSaving = isAdding || isUpdating;

  // Prefill when live details are fetched (merging fallback states beautifully)
  useEffect(() => {
    if (partDetailsData?.part) {
      const part = partDetailsData.part;
      setCategoryId(part.product?.category?._id || '');
      setSubcategoryId(part.product?.subcategory?._id || '');
      setBrandId(part.product?.brand?._id || '');
      setBrandModelId(part.product?.model?._id || '');
      setProductId(part.product?._id || '');
      setQuantity(part.stockQuantity?.toString() || '');
      setAvailability(part.stockAvailable ? 'in_stock' : 'out_of_stock');
    }
  }, [partDetailsData]);

  // Dropdown Mapping Option lists
  const categoryOptions = useMemo(() => {
    return (categoriesData?.categories || []).map((c) => ({
      label: c.name,
      value: c._id,
    }));
  }, [categoriesData]);

  const subcategoryOptions = useMemo(() => {
    return (subcategoriesData?.subcategories || []).map((s) => ({
      label: s.name,
      value: s._id,
    }));
  }, [subcategoriesData]);

  const brandOptions = useMemo(() => {
    return (brandsData?.brands || []).map((b) => ({
      label: b.name,
      value: b._id,
    }));
  }, [brandsData]);

  const modelOptions = useMemo(() => {
    return (brandModelsData?.brandModels || []).map((m) => ({
      label: m.name,
      value: m._id,
    }));
  }, [brandModelsData]);

  const productOptions = useMemo(() => {
    // If in Edit Mode, we manually construct the single selected option since options aren't queried
    if (editItem) {
      const pName = editItem.product?.name || editItem.title || '';
      const pId = editItem.product?._id || editItem.productId || '';
      return [{ label: pName, value: pId }];
    }
    return (productsData?.products || []).map((p) => ({
      label: p.name,
      value: p._id,
    }));
  }, [productsData, editItem]);

  const handleCategorySelect = (opt: any) => {
    setCategoryId(opt.value);
    setSubcategoryId('');
    setProductId('');
  };

  const handleBrandSelect = (opt: any) => {
    setBrandId(opt.value);
    setBrandModelId('');
    setProductId('');
  };

  const handleSave = () => {
    if (!productId) {
      showSnackbar({
        type: 'error',
        title: 'Validation Error',
        description: 'Please select a part to add.',
      });
      return;
    }

    const stockQty = parseInt(quantity, 10);
    if (isNaN(stockQty) || stockQty < 0) {
      showSnackbar({
        type: 'error',
        title: 'Validation Error',
        description: 'Please enter a valid stock quantity.',
      });
      return;
    }

    if (editItem) {
      updatePart(
        {
          id: editItem._id,
          data: {
            stockQuantity: stockQty,
            stockAvailable: availability === 'in_stock',
          },
        },
        {
          onSuccess: (response) => {
            showSnackbar({
              type: 'success',
              title: 'Success',
              description: getSuccessMessage(response, 'Spare part updated successfully'),
            });
            queryClient.invalidateQueries({ queryKey: ['supplier', 'inventory'] });
            navigation.goBack();
          },
          onError: (error: any) => {
            showSnackbar({
              type: 'error',
              title: 'Error',
              description: getErrorMessage(error),
            });
          },
        }
      );
    } else {
      addPart(
        {
          productId,
          stockQuantity: stockQty,
          stockAvailable: availability === 'in_stock',
        },
        {
          onSuccess: (response) => {
            showSnackbar({
              type: 'success',
              title: 'Success',
              description: getSuccessMessage(response, 'Spare part added to inventory successfully'),
            });
            queryClient.invalidateQueries({ queryKey: ['supplier', 'inventory'] });
            navigation.goBack();
          },
          onError: (error: any) => {
            showSnackbar({
              type: 'error',
              title: 'Error',
              description: getErrorMessage(error),
            });
          },
        }
      );
    }
  };

  const RadioItem = ({ label, value }: { label: string; value: string }) => (
    <TouchableOpacity
      style={styles.radioItem}
      onPress={() => setAvailability(value)}
    >
      <View style={[styles.radioButton, availability === value && styles.radioButtonSelected]}>
        {availability === value && <View style={styles.radioInner} />}
      </View>
      <Text style={styles.radioLabel}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <ScreenWrapper withBottomInset={false}>
      <SecondaryHeader
        title={editItem ? t('common.edit') : t('main.inventory.addPartForm.title')}
        onBack={() => navigation.goBack()}
        renderRight={() => (
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text color={theme.colors.gray500}>✕</Text>
          </TouchableOpacity>
        )}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.formField}>
            <SearchableDropdown
              label={t('main.inventory.addPartForm.category')}
              placeholder={loadingCategories ? 'Loading categories...' : t('main.inventory.addPartForm.placeholders.category')}
              options={categoryOptions}
              selectedValue={categoryId}
              onSelect={handleCategorySelect}
              disabled={!!editItem}
            />
          </View>

          <View style={styles.formField}>
            <SearchableDropdown
              label={t('main.inventory.addPartForm.subCategory')}
              placeholder={loadingSubcategories ? 'Loading subcategories...' : t('main.inventory.addPartForm.placeholders.subCategory')}
              options={subcategoryOptions}
              selectedValue={subcategoryId}
              onSelect={(opt) => {
                setSubcategoryId(opt.value);
                setProductId('');
              }}
              disabled={!!editItem || !categoryId}
            />
          </View>

          <View style={styles.formField}>
            <SearchableDropdown
              label={t('main.inventory.addPartForm.brandName')}
              placeholder={loadingBrands ? 'Loading brands...' : t('main.inventory.addPartForm.placeholders.brandName')}
              options={brandOptions}
              selectedValue={brandId}
              onSelect={handleBrandSelect}
              disabled={!!editItem}
            />
          </View>

          <View style={styles.formField}>
            <SearchableDropdown
              label={t('main.inventory.addPartForm.modelName')}
              placeholder={loadingBrandModels ? 'Loading models...' : t('main.inventory.addPartForm.placeholders.modelName')}
              options={modelOptions}
              selectedValue={brandModelId}
              onSelect={(opt) => {
                setBrandModelId(opt.value);
                setProductId('');
              }}
              disabled={!!editItem || !brandId}
            />
          </View>

          <View style={styles.formField}>
            <SearchableDropdown
              label={t('main.inventory.addPartForm.part')}
              placeholder={loadingProducts ? 'Loading parts...' : t('main.inventory.addPartForm.placeholders.part')}
              options={productOptions}
              selectedValue={productId}
              onSelect={(opt) => setProductId(opt.value)}
              disabled={!!editItem}
              required
            />
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>{t('main.inventory.addPartForm.stockQuantity')}</Text>
            <Input
              placeholder={t('main.inventory.addPartForm.placeholders.stockQuantity')}
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
              maxLength={4}
              validationType="phone"
            />
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>{t('main.inventory.addPartForm.availability')}</Text>
            <View style={styles.availabilityContainer}>
              <RadioItem label={t('main.inventory.inStock')} value="in_stock" />
              <RadioItem label={t('main.inventory.outOfStock')} value="out_of_stock" />
            </View>
          </View>
        </ScrollView>

        <ScreenFooter>
          <View style={styles.footer}>
            <Button
              title={isSaving ? t('common.saving', 'Saving...') : t('main.inventory.addPartForm.save')}
              onPress={handleSave}
              style={styles.saveButton}
              loading={isSaving}
              disabled={isSaving || !productId || !quantity.trim()}
            />

            <Button
              title={t('main.inventory.addPartForm.cancel')}
              onPress={() => navigation.goBack()}
              variant="outline"
              style={[styles.cancelButton, { borderColor: theme.colors.gray300 }]}
              textStyle={{ color: theme.colors.textPrimary }}
              disabled={isSaving}
            />
          </View>
        </ScreenFooter>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
};

export default AddPartScreen;
