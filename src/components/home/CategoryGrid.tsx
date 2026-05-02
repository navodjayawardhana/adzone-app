import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Dimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, borderRadius, spacing, shadows } from '@/theme';
import type { Category } from '@/types';

const { width } = Dimensions.get('window');
const ITEM_SIZE = (width - spacing[4] * 2 - spacing[3] * 3) / 4;

interface CategoryGridProps {
  categories: Category[];
  onCategoryPress?: (category: Category) => void;
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({
  categories,
  onCategoryPress,
}) => {
  const router = useRouter();
  const { t } = useTranslation();

  const handlePress = (category: Category) => {
    if (onCategoryPress) {
      onCategoryPress(category);
    } else {
      router.push({
        pathname: '/(tabs)/browse',
        params: { category_id: category.id },
      });
    }
  };

  // Get category icon based on name or use default
  const getCategoryIcon = (categoryName: string): keyof typeof Ionicons.glyphMap => {
    const name = categoryName.toLowerCase();
    if (name.includes('vehicle') || name.includes('car') || name.includes('motor')) return 'car-outline';
    if (name.includes('property') || name.includes('house') || name.includes('land')) return 'home-outline';
    if (name.includes('electronic') || name.includes('phone') || name.includes('computer')) return 'laptop-outline';
    if (name.includes('fashion') || name.includes('cloth')) return 'shirt-outline';
    if (name.includes('furniture') || name.includes('home')) return 'bed-outline';
    if (name.includes('job') || name.includes('work')) return 'briefcase-outline';
    if (name.includes('service')) return 'construct-outline';
    if (name.includes('animal') || name.includes('pet')) return 'paw-outline';
    if (name.includes('sport') || name.includes('hobby')) return 'football-outline';
    if (name.includes('education') || name.includes('book')) return 'book-outline';
    if (name.includes('food') || name.includes('agriculture')) return 'leaf-outline';
    if (name.includes('baby') || name.includes('kid')) return 'happy-outline';
    return 'grid-outline';
  };

  const renderItem = ({ item }: { item: Category }) => {
    // Check both image and icon fields
    const imageSource = item.image || item.icon;

    return (
      <TouchableOpacity
        style={styles.item}
        onPress={() => handlePress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.iconContainer}>
          {imageSource ? (
            <Image
              source={{ uri: imageSource }}
              style={styles.icon}
              contentFit="contain"
              transition={200}
            />
          ) : (
            <Ionicons
              name={getCategoryIcon(item.name)}
              size={28}
              color={colors.primary[500]}
            />
          )}
        </View>
        <Text style={styles.name} numberOfLines={2}>
          {item.name}
        </Text>
        {item.ads_count !== undefined && (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{item.ads_count}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <View style={styles.titleUnderline} />
          <Text style={styles.title}>{t('home.categories')}</Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/browse')}
          style={styles.viewAllButton}
        >
          <Text style={styles.viewAll}>{t('common.viewAll')}</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.primary[500]} />
        </TouchableOpacity>
      </View>
      <FlatList
        data={categories.slice(0, 8)}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        numColumns={4}
        scrollEnabled={false}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.grid}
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
  grid: {
    paddingHorizontal: spacing[4],
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: spacing[4],
  },
  item: {
    width: ITEM_SIZE,
    alignItems: 'center',
  },
  iconContainer: {
    width: ITEM_SIZE - spacing[2],
    height: ITEM_SIZE - spacing[2],
    borderRadius: borderRadius.lg,
    backgroundColor: colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[2],
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  icon: {
    width: '55%',
    height: '55%',
  },
  name: {
    ...typography.captionSmall,
    color: colors.text.primary,
    textAlign: 'center',
    fontWeight: '500',
  },
  countBadge: {
    backgroundColor: colors.background.secondary,
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[0.5],
    borderRadius: borderRadius.full,
    marginTop: spacing[1],
  },
  countText: {
    ...typography.captionSmall,
    color: colors.primary[600],
    fontWeight: '600',
  },
});

export default CategoryGrid;
