import React from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Text,
  RefreshControl,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors, typography, spacing } from '@/theme';
import { AdCard } from './AdCard';
import type { AdListItem } from '@/types';

interface AdListProps {
  ads: AdListItem[];
  variant?: 'grid' | 'list';
  loading?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  onEndReached?: () => void;
  ListHeaderComponent?: React.ComponentType<unknown> | React.ReactElement | null;
  ListEmptyComponent?: React.ComponentType<unknown> | React.ReactElement | null;
  numColumns?: number;
}

export const AdList: React.FC<AdListProps> = ({
  ads,
  variant = 'grid',
  loading = false,
  refreshing = false,
  onRefresh,
  onEndReached,
  ListHeaderComponent,
  ListEmptyComponent,
  numColumns,
}) => {
  const { t } = useTranslation();

  const renderItem = ({ item }: { item: AdListItem }) => (
    <AdCard ad={item} variant={variant} />
  );

  const renderFooter = () => {
    if (!loading) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={colors.primary[500]} />
      </View>
    );
  };

  const renderEmpty = () => {
    if (loading) return null;
    if (ListEmptyComponent) {
      return React.isValidElement(ListEmptyComponent) ? (
        ListEmptyComponent
      ) : (
        <ListEmptyComponent />
      );
    }
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>{t('browse.noAdsFound')}</Text>
      </View>
    );
  };

  const columns = numColumns || (variant === 'grid' ? 2 : 1);

  return (
    <FlatList
      data={ads}
      renderItem={renderItem}
      keyExtractor={(item) => item.id.toString()}
      numColumns={columns}
      key={`list-${columns}`}
      columnWrapperStyle={columns > 1 ? styles.row : undefined}
      contentContainerStyle={[
        styles.container,
        ads.length === 0 && styles.emptyContainer,
      ]}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={ListHeaderComponent}
      ListFooterComponent={renderFooter}
      ListEmptyComponent={renderEmpty}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary[500]]}
            tintColor={colors.primary[500]}
          />
        ) : undefined
      }
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    padding: spacing[4],
    paddingBottom: spacing[10],
  },
  emptyContainer: {
    flexGrow: 1,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: spacing[4],
  },
  footer: {
    paddingVertical: spacing[4],
    alignItems: 'center',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[10],
  },
  emptyText: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});

export default AdList;
