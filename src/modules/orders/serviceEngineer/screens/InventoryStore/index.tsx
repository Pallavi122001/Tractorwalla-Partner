import React, { useState } from 'react';
import { SectionList, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import {
  View,
  Text,
  ScreenWrapper,
  SecondaryHeader,
  SearchInput,
  ServiceCard,
  FilterBottomSheet,
  EmptyState,
  Loader,
  Shimmer,
} from '@components';
import { useTheme, useThemedStyles } from '@theme';
import { useTranslation } from 'react-i18next';
import { createStyles } from './styles';
import { FilterIcon, CartIcon } from '@assets/icons';
import {
  useInfiniteEngineerInventory,
  useEngineerCart,
  useEngineerAddToCart,
  useEngineerUpdateCart,
  useEngineerRemoveFromCart,
  useEngineerCategories,
  useEngineerSubcategories,
  useEngineerBrands,
  useEngineerBrandModels,
  useHomeActiveBooking,
  useEngineerOpenBookingDetails,
  useDebounce,
} from '@hooks';
import { getAbsoluteUrl } from '@utils/urlHelper';
import { useAuthStore } from '@store/useAuthStore';

const InventoryStore = ({ navigation, route }: any) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 500);
  const [filterVisible, setFilterVisible] = useState(false);

  const bookingId = route.params?.bookingId;

  const authActiveBooking = useAuthStore.getState().activeBooking;
  const initialBrandId = route.params?.vehicleBrandId || route.params?.brandId || authActiveBooking?.vehicleBrandId || authActiveBooking?.brandId;
  const initialModelId = route.params?.vehicleModelId || route.params?.brandModelId || route.params?.modelId || authActiveBooking?.vehicleModelId || authActiveBooking?.brandModelId || authActiveBooking?.modelId;

  // Active booking & open booking details for tractor brand/model filter
  const { data: activeBookingRes } = useHomeActiveBooking();
  const activeBooking = activeBookingRes?.booking || activeBookingRes?.result || (activeBookingRes?.ok && (activeBookingRes?.id || activeBookingRes?._id) ? activeBookingRes : null);

  const effectiveBookingId = bookingId || activeBooking?.id || activeBooking?._id;
  const { data: openBookingDetailsRes } = useEngineerOpenBookingDetails(effectiveBookingId || '', !!effectiveBookingId);
  const currentBooking = openBookingDetailsRes?.booking || openBookingDetailsRes?.result || activeBooking || authActiveBooking;

  const targetVehicleBrandId = initialBrandId || currentBooking?.vehicleBrandId || currentBooking?.brandId;
  const targetVehicleModelId = initialModelId || currentBooking?.vehicleModelId || currentBooking?.brandModelId || currentBooking?.modelId;

  // Filters State initialized synchronously with initial params or authActiveBooking on initial render
  const [filters, setFilters] = useState<{
    categoryId?: string;
    subcategoryId?: string;
    brandId?: string;
    brandModelId?: string;
  }>(() => ({
    ...(initialBrandId ? { brandId: initialBrandId } : {}),
    ...(initialModelId ? { brandModelId: initialModelId } : {}),
  }));

  // Auto-set vehicle brand & model filter if loaded asynchronously from active booking
  React.useEffect(() => {
    if (targetVehicleBrandId || targetVehicleModelId) {
      setFilters(prev => {
        let changed = false;
        const updated = { ...prev };

        if (!prev.brandId && targetVehicleBrandId) {
          updated.brandId = targetVehicleBrandId;
          changed = true;
        }
        if (!prev.brandModelId && targetVehicleModelId) {
          updated.brandModelId = targetVehicleModelId;
          changed = true;
        }

        return changed ? updated : prev;
      });
    }
  }, [targetVehicleBrandId, targetVehicleModelId]);

  // React Query APIs
  const {
    data: inventoryData,
    isLoading: isInventoryLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching
  } = useInfiniteEngineerInventory({ ...filters, search: debouncedSearchQuery, limit: 10 });
  const { data: cartData, isLoading: isCartLoading } = useEngineerCart();

  // Load category/brand details for filters
  const { data: categoriesRes } = useEngineerCategories();
  const { data: subcategoriesRes } = useEngineerSubcategories(filters.categoryId || '', !!filters.categoryId);
  const { data: brandsRes } = useEngineerBrands();
  const { data: brandModelsRes } = useEngineerBrandModels(filters.brandId || '', !!filters.brandId);

  const categories = React.useMemo(() => categoriesRes?.categories || categoriesRes?.result || (Array.isArray(categoriesRes) ? categoriesRes : []), [categoriesRes]);
  const subcategories = React.useMemo(() => subcategoriesRes?.subcategories || subcategoriesRes?.result || (Array.isArray(subcategoriesRes) ? subcategoriesRes : []), [subcategoriesRes]);
  const brands = React.useMemo(() => brandsRes?.brands || brandsRes?.result || (Array.isArray(brandsRes) ? brandsRes : []), [brandsRes]);
  const brandModels = React.useMemo(() => brandModelsRes?.brandModels || brandModelsRes?.result || (Array.isArray(brandModelsRes) ? brandModelsRes : []), [brandModelsRes]);

  const activeChips = React.useMemo(() => {
    const list = [];
    if (filters.categoryId) {
      const match = categories.find((c: any) => c._id === filters.categoryId || c.id === filters.categoryId);
      if (match) list.push({ key: 'categoryId', label: match.name || match.title });
    }
    if (filters.subcategoryId) {
      const match = subcategories.find((s: any) => s._id === filters.subcategoryId || s.id === filters.subcategoryId);
      if (match) list.push({ key: 'subcategoryId', label: match.name || match.title });
    }
    if (filters.brandId) {
      const match = brands.find((b: any) => b._id === filters.brandId || b.id === filters.brandId);
      if (match) list.push({ key: 'brandId', label: match.name || match.title || 'Brand' });
    }
    if (filters.brandModelId) {
      const match = brandModels.find((m: any) => m._id === filters.brandModelId || m.id === filters.brandModelId);
      if (match) list.push({ key: 'brandModelId', label: match.name || match.modelName || match.title || 'Model' });
    }
    return list;
  }, [filters, categories, subcategories, brands, brandModels]);

  const handleRemoveFilter = (key: string) => {
    setFilters(prev => {
      const updated = { ...prev, [key]: undefined };
      if (key === 'categoryId') {
        updated.subcategoryId = undefined;
      }
      if (key === 'brandId') {
        updated.brandModelId = undefined;
      }
      return updated;
    });
  };

  const [cart, setCart] = useState<Record<string, number>>({});
  const pendingMutationsRef = React.useRef<Record<string, number>>({});

  // Sync API cart data to local state safely without overwriting pending optimistic updates
  React.useEffect(() => {
    if (cartData) {
      const items = cartData.cart?.items || cartData.items || [];
      const map: Record<string, number> = {};
      items.forEach((item: any) => {
        let pId = '';
        if (item.productId) {
          pId = typeof item.productId === 'object' ? (item.productId._id || item.productId.id) : item.productId;
        } else if (item.product) {
          pId = typeof item.product === 'object' ? (item.product._id || item.product.id) : item.product;
        } else if (item.partId) {
          pId = typeof item.partId === 'object' ? (item.partId._id || item.partId.id) : item.partId;
        } else if (item.part) {
          pId = typeof item.part === 'object' ? (item.part._id || item.part.id) : item.part;
        } else if (item._id || item.id) {
          pId = item._id || item.id;
        }

        if (pId) {
          const qty = Number(item.quantity ?? item.qty ?? 1);
          map[pId] = (map[pId] || 0) + (isNaN(qty) ? 1 : qty);
        }
      });

      setCart(prev => {
        const nextCart = { ...prev };
        Object.keys(map).forEach(pId => {
          if (!pendingMutationsRef.current[pId]) {
            nextCart[pId] = map[pId];
          }
        });
        Object.keys(prev).forEach(pId => {
          if (!map[pId] && !pendingMutationsRef.current[pId]) {
            delete nextCart[pId];
          }
        });
        return nextCart;
      });
    }
  }, [cartData]);

  // Mutations
  const addToCartMutation = useEngineerAddToCart();
  const updateCartMutation = useEngineerUpdateCart();
  const removeFromCartMutation = useEngineerRemoveFromCart();

  const MAX_QTY = 99;
  const debouncedSyncRef = React.useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const initialQtyRef = React.useRef<Record<string, number>>({});

  const handleQuantityChange = (productId: string, rawNewQty: number) => {
    const currentQty = Number(cart[productId] || 0);
    let newQty = Number(rawNewQty);

    // If current quantity in DB is corrupt (> MAX_QTY) and user clicks minus, reset to 0 to clear DB
    if (currentQty > MAX_QTY && newQty < currentQty) {
      newQty = 0;
    } else if (newQty > MAX_QTY) {
      newQty = MAX_QTY;
    }

    // Snappy 0ms optimistic update
    setCart(prev => {
      const newCart = { ...prev };
      if (newQty <= 0) {
        delete newCart[productId];
      } else {
        newCart[productId] = newQty;
      }
      return newCart;
    });

    if (initialQtyRef.current[productId] === undefined) {
      initialQtyRef.current[productId] = currentQty;
    }
    pendingMutationsRef.current[productId] = (pendingMutationsRef.current[productId] || 0) + 1;

    if (debouncedSyncRef.current[productId]) {
      clearTimeout(debouncedSyncRef.current[productId]);
    }

    debouncedSyncRef.current[productId] = setTimeout(async () => {
      const startQty = initialQtyRef.current[productId] ?? currentQty;
      delete initialQtyRef.current[productId];
      delete debouncedSyncRef.current[productId];

      try {
        if (startQty === 0 && newQty > 0) {
          await addToCartMutation.mutateAsync({
            bookingId: effectiveBookingId,
            productId,
            quantity: newQty,
          });
        } else if (newQty > startQty) {
          // Increasing quantity
          try {
            await updateCartMutation.mutateAsync({
              productId,
              quantity: newQty,
              bookingId: effectiveBookingId,
            });
          } catch (updateErr) {
            const delta = newQty - startQty;
            await addToCartMutation.mutateAsync({
              bookingId: effectiveBookingId,
              productId,
              quantity: delta > 0 ? delta : newQty,
            });
          }
        } else if (newQty > 0 && newQty < startQty) {
          // Decreasing quantity - set exact target quantity
          try {
            await updateCartMutation.mutateAsync({
              productId,
              quantity: newQty,
              bookingId: effectiveBookingId,
            });
          } catch (updateErr) {
            try {
              await removeFromCartMutation.mutateAsync({ productId, bookingId: effectiveBookingId });
            } catch {}
            await addToCartMutation.mutateAsync({
              bookingId: effectiveBookingId,
              productId,
              quantity: newQty,
            });
          }
        } else if (newQty <= 0) {
          // Removing item from cart completely
          try {
            await removeFromCartMutation.mutateAsync({ productId, bookingId: effectiveBookingId });
          } catch (removeErr) {
            await updateCartMutation.mutateAsync({
              productId,
              quantity: 0,
              bookingId: effectiveBookingId,
            });
          }
        }
      } catch (error) {
        console.error('Failed to update cart quantity on server:', error);
        setCart(prev => {
          const reverted = { ...prev };
          if (startQty <= 0) {
            delete reverted[productId];
          } else {
            reverted[productId] = startQty;
          }
          return reverted;
        });
      } finally {
        pendingMutationsRef.current[productId] = 0;
      }
    }, 300);
  };

  // Standardize dynamic products from the API
  const allParts = React.useMemo(() => {
    if (!inventoryData?.pages) {
      return [];
    }
    const products = inventoryData.pages.flatMap((page: any) => page.products || page.result || (Array.isArray(page) ? page : []));

    return products.map((prod: any) => {
      // Combine Brand Name and Model Name beautifully for tractorModel
      const brandName = typeof prod.brand === 'object' ? prod.brand?.name : prod.brand;
      const modelName = typeof prod.model === 'object' ? prod.model?.name : prod.model;
      const tModel = [brandName, modelName].filter(Boolean).join(' ');

      // Safely handle category
      const cat = typeof prod.category === 'object' ? (prod.category?.name || 'Tractor Spare Parts') : (prod.category || 'Tractor Spare Parts');

      // Safely handle subcategory/category and construct bullets
      const subcatName = (prod.subcategory && typeof prod.subcategory === 'object') ? prod.subcategory?.name : undefined;
      const displayCategory = subcatName || (typeof prod.category === 'object' ? prod.category?.name : (typeof prod.category === 'string' ? prod.category : undefined));

      const bullets = [
        prod.description || '',
        displayCategory ? `Category: ${displayCategory}` : '',
      ].filter(Boolean);

      // Resolve relative backend image URLs
      let img = getAbsoluteUrl(prod.productImage || prod.image);

      return {
        id: prod._id || prod.id,
        title: prod.name || prod.title || '',
        bullets,
        tractorModel: tModel,
        price: prod.price || 0,
        mrp: prod.mrp ? String(prod.mrp) : undefined,
        strikePrice: prod.mrp ? String(prod.mrp) : undefined,
        image: img,
        rating: undefined, // Hide rating
        category: cat,
        brandLogoUrl: typeof prod.brand === 'object' ? prod.brand?.logoUrl : undefined,
      };
    });
  }, [inventoryData]);

  // Group dynamic parts into categorised sections for SectionList
  const sections = React.useMemo(() => {
    const groups: Record<string, any[]> = {};

    // Group all active items
    allParts.forEach((part: any) => {
      const cat = part.category || 'Tractor Spare Parts';
      if (!groups[cat]) {
        groups[cat] = [];
      }
      groups[cat].push(part);
    });

    // Generate sections filtered by search query
    return Object.keys(groups).map(category => {
      const searchTerms = searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const filteredData = groups[category].filter(part => {
        if (!searchTerms.length) return true;
        const titleStr = part.title.toLowerCase();
        const catStr = (part.category || '').toLowerCase();
        const modelStr = (part.tractorModel || '').toLowerCase();
        const descStr = (part.bullets || []).join(' ').toLowerCase();
        const fullStr = `${titleStr} ${catStr} ${modelStr} ${descStr}`;
        
        return searchTerms.every(term => fullStr.includes(term));
      });
      return {
        title: category,
        data: filteredData,
      };
    }).filter(section => section.data.length > 0);
  }, [allParts, searchQuery]);

  const totalItemsCount = Object.values(cart).reduce((a, b) => Number(a) + Number(b), 0);
  const totalPriceAmount = allParts.reduce((acc: any, part: any) => {
    const qty = Number(cart[part.id] || 0);
    return acc + (qty ? Number(part.price || 0) * qty : 0);
  }, 0);

  const renderPartItem = ({ item }: { item: any }) => {
    const quantity = cart[item.id] || 0;

    return (
      <ServiceCard
        item={item}
        quantity={quantity}
        onQuantityChange={(newQty) => handleQuantityChange(item.id, newQty)}
        onPress={() => { }}
        buttonTitle={t('common.add', 'Add')}
        containerStyle={styles.cardMargin}
      />
    );
  };

  const isLoading = isInventoryLoading || isCartLoading;

  return (
    <ScreenWrapper withBottomInset={false}>
      <SecondaryHeader
        title={t('main.home.buyParts.title', 'Store')}
        onBack={() => navigation.goBack()}
        backgroundColor={theme.colors.DeepGreen}
        titleColor={theme.colors.white}
        backIconColor={theme.colors.white}
      />

      <View style={styles.headerExtension}>
        <View style={styles.searchWrapper}>
          <SearchInput
            placeholder={t('main.home.buyParts.searchPlaceholder', 'Search for Kits')}
            value={searchQuery}
            onChangeText={setSearchQuery}
            containerStyle={styles.searchInput}
            rightIcon={
              <TouchableOpacity onPress={() => setFilterVisible(true)}>
                <FilterIcon
                  size={18}
                  color={activeChips.length > 0 ? theme.colors.DeepGreen : theme.colors.textPrimary}
                />
              </TouchableOpacity>
            }
          />
        </View>

        {activeChips.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterChipsScroll}
            contentContainerStyle={{ paddingRight: 16 }}
          >
            {activeChips.map(chip => (
              <TouchableOpacity
                key={chip.key}
                style={styles.chip}
                onPress={() => handleRemoveFilter(chip.key)}
              >
                <Text style={styles.chipText}>{chip.label}</Text>
                <Text style={styles.chipCloseText}>×</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>

      <View style={styles.container}>
        {isLoading && totalItemsCount === 0 ? (
          <View style={{ paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <View key={item} style={[styles.cardMargin, { flexDirection: 'row', padding: 12, backgroundColor: theme.colors.white, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 }]}>
                {/* Image Placeholder */}
                <Shimmer width={80} height={80} borderRadius={8} />
                
                {/* Content Placeholder */}
                <View style={{ flex: 1, marginLeft: 12, justifyContent: 'space-between' }}>
                  <View style={{ gap: 6 }}>
                    <Shimmer width="80%" height={16} borderRadius={4} />
                    <Shimmer width="60%" height={12} borderRadius={4} />
                  </View>
                  
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                    <Shimmer width={60} height={18} borderRadius={4} />
                    <Shimmer width={70} height={30} borderRadius={15} />
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <SectionList
            sections={sections}
            keyExtractor={(item) => item.id}
            renderItem={renderPartItem}
            renderSectionHeader={({ section: { title } }) => (
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>{t(title, title)}</Text>
              </View>
            )}
            ListEmptyComponent={
              <EmptyState
                icon={<CartIcon size={64} color={theme.colors.gray300} />}
                title={t('main.inventory.noItems', 'No Items')}
                subtitle={t('main.inventory.noItemsDesc', 'No items found matching your search.')}
              />
            }
            contentContainerStyle={styles.listContent}
            stickySectionHeadersEnabled={false}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={refetch}
                colors={[theme.colors.DeepGreen]}
                tintColor={theme.colors.DeepGreen}
              />
            }
            onEndReached={() => {
              if (hasNextPage) {
                fetchNextPage();
              }
            }}
            onEndReachedThreshold={0.5}
            ListFooterComponent={
              isFetchingNextPage ? (
                <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                  <Loader inline visible={true} />
                </View>
              ) : null
            }
          />
        )}
      </View>

      {totalItemsCount > 0 && (
        <View style={styles.footer}>
          <View style={styles.footerLeft}>
            <Text size={10} color={theme.colors.white90}>{totalItemsCount} {t('common.itemsSelected', 'Items Selected')}</Text>
            <Text size={14} variant="bold" color={theme.colors.white}>₹{totalPriceAmount}</Text>
          </View>
          <TouchableOpacity
            style={styles.addJobButton}
            onPress={() => navigation.navigate('InventoryCart', { bookingId })}
          >
            <Text size={14} variant="medium" color={theme.colors.white}>{t('main.home.buyParts.addToJob', 'Add to Job')}</Text>
            <Text size={18} color={theme.colors.white} style={{ marginLeft: 6 }}>+</Text>
          </TouchableOpacity>
        </View>
      )}

      <FilterBottomSheet
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        initialFilters={filters}
        onApply={(selectedFilters) => {
          setFilters(selectedFilters);
          setFilterVisible(false);
        }}
      />
    </ScreenWrapper>
  );
};

export default InventoryStore;
