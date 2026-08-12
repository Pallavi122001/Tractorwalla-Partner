import React, { useState } from 'react';
import {
  ActivityIndicator,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Text, SearchInput, Button, GlobalBottomSheet, View, TouchableOpacity, ScrollView } from '@components';
import { useTheme } from '@theme';
import { AppTheme } from '@theme';
import { createStyles } from './styles';
import {
  useEngineerCategories,
  useEngineerSubcategories,
  useEngineerBrands,
  useEngineerBrandModels,
} from '@hooks';

const filterTabs = ['Category', 'Subcategory', 'Brand', 'Model'] as const;
type FilterTab = typeof filterTabs[number];

interface FilterBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  onApply: (selectedFilters: {
    categoryId?: string;
    subcategoryId?: string;
    brandId?: string;
    brandModelId?: string;
  }) => void;
  initialFilters: {
    categoryId?: string;
    subcategoryId?: string;
    brandId?: string;
    brandModelId?: string;
  };
}

const FilterBottomSheet: React.FC<FilterBottomSheetProps> = ({
  visible,
  onClose,
  onApply,
  initialFilters,
}) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState<FilterTab>('Category');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedItems, setSelectedItems] = useState<{
    Category?: string;
    Subcategory?: string;
    Brand?: string;
    Model?: string;
  }>({
    Category: initialFilters.categoryId,
    Subcategory: initialFilters.subcategoryId,
    Brand: initialFilters.brandId,
    Model: initialFilters.brandModelId,
  });

  // Sync state when bottom sheet is visible
  React.useEffect(() => {
    if (visible) {
      setSelectedItems({
        Category: initialFilters.categoryId,
        Subcategory: initialFilters.subcategoryId,
        Brand: initialFilters.brandId,
        Model: initialFilters.brandModelId,
      });
    }
  }, [visible, initialFilters]);

  // Dynamic API Fetching
  const { data: categoriesRes, isLoading: isCategoriesLoading } = useEngineerCategories(visible);
  const { data: subcategoriesRes, isLoading: isSubcategoriesLoading } = useEngineerSubcategories(
    selectedItems.Category || '',
    visible && !!selectedItems.Category
  );
  const { data: brandsRes, isLoading: isBrandsLoading } = useEngineerBrands(visible);
  const { data: brandModelsRes, isLoading: isBrandModelsLoading } = useEngineerBrandModels(
    selectedItems.Brand || '',
    visible && !!selectedItems.Brand
  );

  const categories = React.useMemo(() => {
    return categoriesRes?.categories || categoriesRes?.result || (Array.isArray(categoriesRes) ? categoriesRes : []);
  }, [categoriesRes]);

  const subcategories = React.useMemo(() => {
    return subcategoriesRes?.subcategories || subcategoriesRes?.result || (Array.isArray(subcategoriesRes) ? subcategoriesRes : []);
  }, [subcategoriesRes]);

  const brands = React.useMemo(() => {
    return brandsRes?.brands || brandsRes?.result || (Array.isArray(brandsRes) ? brandsRes : []);
  }, [brandsRes]);

  const brandModels = React.useMemo(() => {
    return brandModelsRes?.brandModels || brandModelsRes?.result || (Array.isArray(brandModelsRes) ? brandModelsRes : []);
  }, [brandModelsRes]);

  const handleToggleItem = (id: string) => {
    setSelectedItems(prev => {
      if (activeTab === 'Category') {
        const isSelected = prev.Category === id;
        return {
          ...prev,
          Category: isSelected ? undefined : id,
          Subcategory: undefined,
        };
      }
      if (activeTab === 'Subcategory') {
        const isSelected = prev.Subcategory === id;
        return {
          ...prev,
          Subcategory: isSelected ? undefined : id,
        };
      }
      if (activeTab === 'Brand') {
        const isSelected = prev.Brand === id;
        return {
          ...prev,
          Brand: isSelected ? undefined : id,
          Model: undefined,
        };
      }
      if (activeTab === 'Model') {
        const isSelected = prev.Model === id;
        return {
          ...prev,
          Model: isSelected ? undefined : id,
        };
      }
      return prev;
    });
  };

  const handleClearAll = () => {
    setSelectedItems({
      Category: undefined,
      Subcategory: undefined,
      Brand: undefined,
      Model: undefined,
    });
    onApply({
      categoryId: undefined,
      subcategoryId: undefined,
      brandId: undefined,
      brandModelId: undefined,
    });
  };

  const handleApply = () => {
    onApply({
      categoryId: selectedItems.Category,
      subcategoryId: selectedItems.Subcategory,
      brandId: selectedItems.Brand,
      brandModelId: selectedItems.Model,
    });
  };

  const filteredItems = React.useMemo(() => {
    let list: any[] = [];
    if (activeTab === 'Category') {
      list = categories;
    } else if (activeTab === 'Subcategory') {
      list = subcategories;
    } else if (activeTab === 'Brand') {
      list = brands;
    } else if (activeTab === 'Model') {
      list = brandModels;
    }
    return list.filter(item =>
      (item.name || '').toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [activeTab, searchQuery, categories, subcategories, brands, brandModels]);

  const isTabLoading =
    (activeTab === 'Category' && isCategoriesLoading) ||
    (activeTab === 'Subcategory' && isSubcategoriesLoading) ||
    (activeTab === 'Brand' && isBrandsLoading) ||
    (activeTab === 'Model' && isBrandModelsLoading);

  const isDependencyMissing =
    (activeTab === 'Subcategory' && !selectedItems.Category) ||
    (activeTab === 'Model' && !selectedItems.Brand);

  return (
    <GlobalBottomSheet
      visible={visible}
      onClose={onClose}
      title={t('main.home.buyParts.filters.title', 'Filters and Sorting')}
    >
      <View style={styles.container}>

        {/* Search */}
        <View style={styles.searchWrapper}>
          <SearchInput
            placeholder={`${t('main.home.buyParts.filters.searchPrefix', 'Search by')} ${t(`main.home.buyParts.filters.tabs.${activeTab}`, activeTab)}`}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Content */}
        <View style={styles.contentRow}>

          {/* Sidebar */}
          <View style={[styles.sidebar, { backgroundColor: theme.colors.gray100 }]}>
            {filterTabs.map(tab => {
              const isActive = activeTab === tab;

              return (
                <TouchableOpacity
                  key={tab}
                  style={[
                    styles.tabItem,
                    isActive && styles.activeTab,
                    isActive && { borderLeftColor: theme.colors.DeepGreen },
                  ]}
                  onPress={() => {
                    setActiveTab(tab);
                    setSearchQuery('');
                  }}
                >
                  <Text
                    variant={isActive ? 'bold' : 'regular'}
                    size={13}
                    color={isActive ? theme.colors.black : theme.colors.gray600}
                  >
                    {t(`main.home.buyParts.filters.tabs.${tab}`, tab)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Options */}
          <View style={styles.optionsContainer}>
            <Text variant="semiBold" size={14} color={theme.colors.textPrimary} style={styles.sectionTitle}>
              {t(`main.home.buyParts.filters.tabs.${activeTab}`, activeTab)}
            </Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              {isDependencyMissing ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 150, paddingHorizontal: 16 }}>
                  <Text style={{ textAlign: 'center' }} size={13} color={theme.colors.gray500}>
                    {activeTab === 'Subcategory'
                      ? 'Please select a Category first to view subcategories.'
                      : 'Please select a Brand first to view models.'}
                  </Text>
                </View>
              ) : isTabLoading ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 150 }}>
                  <ActivityIndicator size="small" color={theme.colors.DeepGreen} />
                </View>
              ) : filteredItems.length === 0 ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 150 }}>
                  <Text size={13} color={theme.colors.gray500}>No items found</Text>
                </View>
              ) : (
                <View style={styles.optionsGrid}>
                  {filteredItems.map(item => {
                    const isSelected = selectedItems[activeTab] === item._id;

                    return (
                      <TouchableOpacity
                        key={item._id}
                        style={[
                          styles.optionButton,
                          {
                            borderColor: isSelected
                              ? theme.colors.DeepGreen
                              : theme.colors.gray300,
                            backgroundColor: isSelected
                              ? theme.colors.brandRedLight
                              : theme.colors.white,
                          },
                        ]}
                        onPress={() => handleToggleItem(item._id)}
                      >
                        <Text
                          variant={isSelected ? 'bold' : 'regular'}
                          size={13}
                          color={isSelected ? theme.colors.DeepGreen : theme.colors.gray700}
                        >
                          {item.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </ScrollView>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Button
            title={t('main.home.buyParts.filters.clearAll', 'Clear All')}
            onPress={handleClearAll}
            style={[styles.footerButton, { backgroundColor: theme.colors.lightgreen }]}
            textStyle={{
              color: theme.colors.DeepGreen,
              fontFamily: theme.fontfamily.poppinsBold,
              fontSize: 14,
            }}
          />

          <Button
            title={t('main.home.buyParts.filters.apply', 'Apply')}
            onPress={handleApply}
            style={styles.footerButton}
            textStyle={{
              fontFamily: theme.fontfamily.poppinsBold,
              fontSize: 14,
            }}
          />
        </View>
      </View>
    </GlobalBottomSheet>
  );
};

// ─── Styles ─────────────────────────



export default FilterBottomSheet;