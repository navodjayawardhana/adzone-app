import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows } from '@/theme';
import { AdCard } from '@/components/ads';
import type { AdListItem } from '@/types';

interface AdSectionProps {
  title: string;
  ads: AdListItem[];
  showViewAll?: boolean;
  onViewAllPress?: () => void;
  emptyMessage?: string;
}

export const AdSection: React.FC<AdSectionProps> = ({
  title,
  ads,
  showViewAll = true,
  onViewAllPress,
  emptyMessage,
}) => {
  const router = useRouter();
  const { t } = useTranslation();

  const handleViewAll = () => {
    if (onViewAllPress) {
      onViewAllPress();
    } else {
      router.push('/(tabs)/browse');
    }
  };

  const renderItem = ({ item }: { item: AdListItem }) => (
    <View style={styles.cardWrapper}>
      <AdCard ad={item} variant="grid" />
    </View>
  );

  if (ads.length === 0 && emptyMessage) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <View style={styles.titleUnderline} />
            <Text style={styles.title}>{title}</Text>
          </View>
        </View>
        <View style={styles.emptyContainer}>
          <Ionicons name="pricetag-outline" size={48} color={colors.gray[300]} />
          <Text style={styles.emptyText}>{emptyMessage}</Text>
        </View>
      </View>
    );
  }

  if (ads.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <View style={styles.titleUnderline} />
          <Text style={styles.title}>{title}</Text>
        </View>
        {showViewAll && (
          <TouchableOpacity onPress={handleViewAll} style={styles.viewAllButton}>
            <Text style={styles.viewAll}>{t('common.viewAll')}</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.primary[500]} />
          </TouchableOpacity>
        )}
      </View>
      <FlatList
        data={ads}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing[4],
    backgroundColor: colors.white,
    marginHorizontal: spacing[4],
    borderRadius: borderRadius.xl,
    paddingVertical: spacing[4],
    ...shadows.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    marginBottom: spacing[4],
  },
  titleContainer: {
    position: 'relative',
  },
  titleUnderline: {
    position: 'absolute',
    bottom: -4,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: colors.primary[500],
    borderRadius: borderRadius.full,
  },
  title: {
    ...typography.h5,
    color: colors.text.primary,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
  },
  viewAll: {
    ...typography.label,
    color: colors.primary[500],
  },
  list: {
    paddingHorizontal: spacing[4],
    gap: spacing[3],
  },
  cardWrapper: {
    marginRight: spacing[3],
  },
  emptyContainer: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[8],
    alignItems: 'center',
    gap: spacing[3],
  },
  emptyText: {
    ...typography.body,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
});

export default AdSection;
