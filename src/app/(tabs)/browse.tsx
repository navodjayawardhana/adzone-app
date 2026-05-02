import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { SearchBar, EmptyState } from '@/components/common';
import { AdCard } from '@/components/ads';
import { useBrowseAds, useHomeCategories } from '@/hooks';
import { useAdsStore } from '@/stores';
import { colors, typography, spacing, borderRadius } from '@/theme';
import type { AdListItem, AdFilters } from '@/types';

export default function BrowseScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ category_id?: string }>();

  const { filters, setFilters, searchQuery, setSearchQuery } = useAdsStore();
  const { data: categories } = useHomeCategories();

  // Initialize filters from params
  React.useEffect(() => {
    if (params.category_id) {
      setFilters({ category_id: parseInt(params.category_id) });
    }
  }, [params.category_id]);

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useBrowseAds(filters);

  const [refreshing, setRefreshing] = useState(false);

  const ads = useMemo(() => {
    return data?.pages.flatMap((page) => page.data) || [];
  }, [data]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setFilters({ search: query, page: 1 });
  }, [setSearchQuery, setFilters]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const handleCategorySelect = (categoryId: number | null) => {
    setFilters({ category_id: categoryId || undefined, page: 1 });
  };

  const renderHeader = () => (
    <View style={styles.header}>
      {/* Search Bar */}
      <SearchBar
        value={searchQuery}
        onChangeText={handleSearch}
        onSubmit={handleSearch}
        showFilterButton
        onFilterPress={() => {
          // TODO: Open filter bottom sheet
        }}
      />

      {/* Categories Horizontal Scroll */}
      {categories && categories.length > 0 && (
        <FlatList
          data={[{ id: 0, name: t('browse.allCategories') }, ...categories]}
          keyExtractor={(item) => item.id.toString()}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.categoryChip,
                (filters.category_id === item.id || (item.id === 0 && !filters.category_id)) &&
                  styles.categoryChipActive,
              ]}
              onPress={() => handleCategorySelect(item.id === 0 ? null : item.id)}
            >
              <Text
                style={[
                  styles.categoryChipText,
                  (filters.category_id === item.id || (item.id === 0 && !filters.category_id)) &&
                    styles.categoryChipTextActive,
                ]}
              >
                {item.name}
              </Text>
            </TouchableOpacity>
          )}
        />
      )}

      {/* Results count */}
      {data?.pages[0]?.total !== undefined && (
        <Text style={styles.resultsCount}>
          {t('browse.resultsCount', { count: data.pages[0].total })}
        </Text>
      )}
    </View>
  );

  const renderItem = ({ item, index }: { item: AdListItem; index: number }) => (
    <View style={[styles.cardWrapper, index % 2 === 1 && styles.cardWrapperRight]}>
      <AdCard ad={item} variant="grid" />
    </View>
  );

  const renderFooter = () => {
    if (!isFetchingNextPage) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={colors.primary[500]} />
      </View>
    );
  };

  const renderEmpty = () => {
    if (isLoading) return null;
    return (
      <EmptyState
        icon="search-outline"
        title={t('browse.noAdsFound')}
        description="Try adjusting your filters or search terms"
      />
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={ads}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.listContent,
          ads.length === 0 && styles.emptyContent,
        ]}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshing={refreshing}
        onRefresh={handleRefresh}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  header: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[2],
    paddingBottom: spacing[3],
    backgroundColor: colors.background.primary,
  },
  categoriesList: {
    paddingVertical: spacing[3],
    gap: spacing[2],
  },
  categoryChip: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
    backgroundColor: colors.background.secondary,
    marginRight: spacing[2],
  },
  categoryChipActive: {
    backgroundColor: colors.primary[500],
  },
  categoryChipText: {
    ...typography.labelSmall,
    color: colors.text.secondary,
  },
  categoryChipTextActive: {
    color: colors.white,
  },
  resultsCount: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    marginTop: spacing[2],
  },
  listContent: {
    padding: spacing[4],
    paddingTop: 0,
  },
  emptyContent: {
    flexGrow: 1,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: spacing[4],
  },
  cardWrapper: {
    width: '48%',
  },
  cardWrapperRight: {
    // Handled by justifyContent: 'space-between'
  },
  footer: {
    paddingVertical: spacing[4],
    alignItems: 'center',
  },
});
