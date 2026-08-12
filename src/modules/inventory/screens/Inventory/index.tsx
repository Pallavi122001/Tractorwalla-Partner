import React, { useState, useMemo } from 'react';
import { SectionList, RefreshControl } from 'react-native';
import {
  ScreenWrapper,
  View,
  Text,
  SecondaryHeader,
  SearchInput,
  ServiceCard,
  Button,
  FooterComponent,
  Loader,
  EmptyState,
  Shimmer,
} from '@components';
import { CartIcon } from '@assets/icons';
import { useTheme, useThemedStyles } from '@theme';
import { useTranslation } from 'react-i18next';
import { createStyles } from './styles';
import DeletePartModal from './components/DeletePartModal';
import { useInfiniteSupplierMyParts, useSupplierDeleteInventoryPart, useDebounce } from '@hooks';
import { useSnackbarStore } from '@store/useSnackbarStore';
import { getErrorMessage, getSuccessMessage } from '@utils/error';
import { getAbsoluteUrl } from '@utils/urlHelper';

const InventoryScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const showSnackbar = useSnackbarStore(state => state.showSnackbar);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<any>(null);

  // Live query & delete mutation
  const { 
    data, 
    isLoading, 
    fetchNextPage, 
    hasNextPage, 
    isFetchingNextPage,
    refetch,
    isRefetching
  } = useInfiniteSupplierMyParts({ search: debouncedSearch, limit: 10 });
  const { mutate: deletePart } = useSupplierDeleteInventoryPart();

  const getProductImageUrl = (url?: string) => {
    if (!url) return '';
    return getAbsoluteUrl(url);
  };

  // Group and map live parts into category sections
  const sections = useMemo(() => {
    if (!data?.pages) return [];

    const parts = data.pages.flatMap((page: any) => page.parts || []);

    const groups: { [key: string]: any[] } = {};

    parts.forEach((part: any) => {
      const categoryName = part.product?.category?.name || t('main.inventory.title');
      if (!groups[categoryName]) {
        groups[categoryName] = [];
      }

      const mappedItem = {
        ...part,
        id: part._id,
        title: part.product?.name || '',
        description: part.product?.description || '',
        price: part.sellingPrice,
        mrp: part.product?.mrp ? String(part.product.mrp) : (part.product?.price ? String(part.product.price) : undefined),
        strikePrice: part.product?.mrp ? String(part.product.mrp) : (part.product?.price ? String(part.product.price) : undefined),
        availability: part.stockAvailable ? 'in_stock' : 'out_of_stock',
        stock: part.stockQuantity,
        image: part.product?.productImage
          ? getProductImageUrl(part.product.productImage)
          : null,
      };

      groups[categoryName].push(mappedItem);
    });

    return Object.keys(groups).map(categoryName => ({
      title: categoryName,
      data: groups[categoryName],
    }));
  }, [data, t]);

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const handleDeletePress = (item: any) => {
    console.log('Opening delete modal for:', item?.title);
    setItemToDelete(item);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (!itemToDelete?._id) return;

    deletePart(itemToDelete._id, {
      onSuccess: (response) => {
        showSnackbar({
          type: 'success',
          title: 'Success',
          description: getSuccessMessage(response, 'Spare part deleted successfully'),
        });
        setShowDeleteModal(false);
        setItemToDelete(null);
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

  const renderItem = ({ item }: { item: any }) => {
    const isInStock = item.availability === 'in_stock';
    const statusText = isInStock
      ? `${t('main.inventory.inStock')} • ${item.stock} ${t('main.inventory.units')}`
      : t('main.inventory.outOfStock');
    const statusColor = isInStock ? theme.colors.greenSuccess : theme.colors.error;
    const statusBgColor = isInStock ? theme.colors.lightgreen : theme.colors.brandRedLight;

    return (
      <ServiceCard
        item={item}
        onPress={() => { }}
        onEdit={() => navigation.navigate('AddPart', { item })}
        onDelete={() => handleDeletePress(item)}
        showButton={false}
        statusText={statusText}
        statusColor={statusColor}
        statusBgColor={statusBgColor}
        containerStyle={{ marginHorizontal: 16, marginBottom: 12 }}
      />
    );
  };

  if (isLoading) {
    return (
      <ScreenWrapper withBottomInset={false}>
        <View style={styles.header}>
          <SecondaryHeader
            title={t('main.inventory.title')}
            backgroundColor="transparent"
            titleColor={theme.colors.white}
            backIconColor={theme.colors.white}
            onBack={() => navigation.goBack()}
          />
        </View>
        <View style={{ flex: 1, backgroundColor: theme.colors.white, paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <View key={item} style={{ flexDirection: 'row', padding: 12, backgroundColor: theme.colors.white, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 }}>
              <Shimmer width={80} height={80} borderRadius={8} />
              
              <View style={{ flex: 1, marginLeft: 12, justifyContent: 'space-between' }}>
                <View style={{ gap: 6 }}>
                  <Shimmer width="80%" height={16} borderRadius={4} />
                  <Shimmer width="60%" height={12} borderRadius={4} />
                </View>
                
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                  <Shimmer width={60} height={18} borderRadius={4} />
                  <Shimmer width={24} height={24} borderRadius={12} />
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper withBottomInset={false}>
      <View style={styles.header}>
        <SecondaryHeader
          title={t('main.inventory.title')}
          backgroundColor="transparent"
          titleColor={theme.colors.white}
          backIconColor={theme.colors.white}
          onBack={() => navigation.goBack()}
        />
      </View>

      <View style={styles.container}>
        {!(sections.length === 0 && search === '') && (
          <View style={styles.searchContainer}>
            <SearchInput
              placeholder={t('main.inventory.searchPlaceholder')}
              value={search}
              onChangeText={setSearch}
            />
          </View>
        )}

        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          renderSectionHeader={({ section: { title } }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t(title, title)}</Text>
            </View>
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              colors={[theme.colors.DeepGreen]}
              tintColor={theme.colors.DeepGreen}
            />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPage ? (
              <View style={{ padding: 20 }}>
                <Loader inline visible={true} message={t('main.inventory.loading', 'Loading...')} />
              </View>
            ) : null
          }
          ListEmptyComponent={
            <EmptyState
              icon={<CartIcon size={64} color={theme.colors.gray300} />}
              title={t('main.inventory.noItems')}
              subtitle={t('main.inventory.noItemsSubtitle', 'Add parts to your inventory to start selling.')}
            />
          }
        />
      </View>

      <View style={styles.footer}>
        <FooterComponent>
          <Button
            title={t('main.inventory.addPart')}
            onPress={() => navigation.navigate('AddPart')}
          />
        </FooterComponent>
      </View>

      <DeletePartModal
        visible={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onDelete={confirmDelete}
      />
    </ScreenWrapper>
  );
};

export default InventoryScreen;

