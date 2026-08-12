import { SearchIcon } from '@assets/icons';
import { useTheme } from '@theme';
import Text from '../Text';
import View from '../View';
import TextInput from '../TextInput';
import EmptyState from '../EmptyState';
import Loader from '../Loader';
import React, { forwardRef, memo, useCallback, useMemo, useState } from 'react';
import { styles } from './styles';
import {
  FlatList as RNFlatList,
  FlatListProps as RNFlatListProps,
  ActivityIndicator,
  RefreshControl,
  ListRenderItem,
  Dimensions,
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export interface FlatListProps<T>
  extends Omit<RNFlatListProps<T>, 'renderItem' | 'data'> {
  data: T[];
  renderItem: ListRenderItem<T>;

  /** Loading */
  loading?: boolean;
  loadingMessage?: string;

  /** Pull to refresh */
  refreshing?: boolean;
  onRefresh?: () => void;

  /** Pagination */
  onLoadMore?: () => void;
  isFetchingMore?: boolean;

  /** Empty */
  emptyMessage?: string;
  emptyIcon?: React.ReactNode;
  EmptyComponent?: React.ReactNode;

  /** Error */
  error?: string | null;

  /** 🔎 Search */
  enableSearch?: boolean;
  hideSearchBar?: boolean;
  searchPlaceholder?: string;
  searchKeys?: (keyof T)[];
  searchValue?: string;
  onSearchChange?: (text: string) => void;
  searchBarProps?: Partial<import('../TextInput').TextInputProps>;
}


function FlatListComponent<T extends Record<string, any>>(
  {
    data,
    renderItem,
    keyExtractor,
    loading,
    loadingMessage,
    refreshing,
    onRefresh,
    onLoadMore,
    isFetchingMore,
    emptyMessage = 'No items available',
    emptyIcon,
    EmptyComponent,
    error,

    enableSearch = false,
    hideSearchBar = false,
    searchPlaceholder = 'Search...',
    searchKeys = [],
    searchValue,
    onSearchChange,
    searchBarProps = {},

    contentContainerStyle,
    ...rest
  }: FlatListProps<T>,
  ref: React.Ref<RNFlatList<T>>,
) {
  const { theme } = useTheme();
  /**
   * Internal search state (if uncontrolled)
   */
  const [internalSearch, setInternalSearch] = useState('');

  const searchText = searchValue ?? internalSearch;

  /**
   * Handle search change
   */
  const handleSearch = useCallback(
    (text: string) => {
      if (onSearchChange) {
        onSearchChange(text);
      } else {
        setInternalSearch(text);
      }
    },
    [onSearchChange],
  );

  /**
   * 🔎 Filtered Data (Memoized)
   */
  const filteredData = useMemo(() => {
    if (!enableSearch || !searchText?.trim()) {
      return data;
    }

    const lower = searchText.toLowerCase();

    return data.filter(item =>
      searchKeys.some(key => {
        const value = item[key];
        if (value == null) return false;
        return value.toString().toLowerCase().includes(lower);
      }),
    );
  }, [data, enableSearch, searchText, searchKeys]);

  /**
   * Default key extractor
   */
  const defaultKeyExtractor = useCallback(
    (item: any, index: number) =>
      keyExtractor
        ? keyExtractor(item, index)
        : item?.id?.toString() ?? index.toString(),
    [keyExtractor],
  );

  /**
   * Pagination footer
   */
  const renderFooter = useMemo(() => {
    if (!isFetchingMore) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" />
      </View>
    );
  }, [isFetchingMore]);

  /**
   * Empty state
   */
  const renderEmpty = useMemo(() => {
    if (loading) return null;

    if (error) {
      return (
        <View style={styles.center}>
          <Text style={[styles.errorText, { color: theme.colors.error }]}>{error}</Text>
        </View>
      );
    }

    if (EmptyComponent) {
      return <>{EmptyComponent}</>;
    }

    if (rest.horizontal) {
      return (
        <View style={{ width: SCREEN_WIDTH - 32, alignSelf: 'center', justifyContent: 'center', alignItems: 'center' }}>
          <EmptyState
            icon={emptyIcon}
            title={emptyMessage}
            isCompact={true}
          />
        </View>
      );
    }

    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyMessage}
      />
    );
  }, [loading, error, EmptyComponent, emptyIcon, emptyMessage, rest.horizontal, theme]);

  /**
   * onEndReached
   */
  const handleEndReached = useCallback(() => {
    if (!isFetchingMore && onLoadMore) {
      onLoadMore();
    }
  }, [isFetchingMore, onLoadMore]);

  /**
   * Search Header
   */
  const renderSearchBar = useMemo(() => {
    if (!enableSearch || hideSearchBar) return null;

    return (
      <View style={styles.searchContainer}>
        <TextInput
          size="sm"
          value={searchText}
          onChangeText={handleSearch}
          leftIcon={<SearchIcon size={16} color={theme.colors.black} />}
          style={{ borderRadius: 25 }}
          placeholder={searchPlaceholder}
          {...searchBarProps}
        />

      </View>
    );
  }, [
    enableSearch,
    hideSearchBar,
    searchText,
    handleSearch,
    searchPlaceholder,
    searchBarProps,
  ]);

  /**
   * Initial loader
   */
  if (loading && data.length === 0) {
    return (
      <View style={styles.center}>
        <Loader inline visible={true} message={loadingMessage || 'Loading...'} />
      </View>
    );
  }

  const isEmpty = filteredData.length === 0;

  return (
    <RNFlatList
      ref={ref}
      data={filteredData}
      renderItem={renderItem}
      keyExtractor={defaultKeyExtractor}
      ListHeaderComponent={renderSearchBar}
      ListEmptyComponent={renderEmpty}
      ListFooterComponent={renderFooter}
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.5}
      removeClippedSubviews
      maxToRenderPerBatch={10}
      windowSize={10}
      initialNumToRender={8}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={!!refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.DeepGreen]}
            tintColor={theme.colors.DeepGreen}
          />
        ) : undefined
      }
      contentContainerStyle={[
        isEmpty
          ? rest.horizontal
            ? { flexGrow: 1, justifyContent: 'center', alignItems: 'center' }
            : { flexGrow: 1, justifyContent: 'center', alignItems: 'center' }
          : { flexGrow: 1 },
        contentContainerStyle,
      ]}
      {...rest}
    />
  );

}

const FlatList = memo(forwardRef(FlatListComponent)) as <T>(
  props: FlatListProps<T> & { ref?: React.Ref<RNFlatList<T>> },
) => React.ReactElement;

export default FlatList;


