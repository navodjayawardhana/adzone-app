import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';

import { Button, Card, LoadingSpinner } from '@/components/ui';
import { useAuthStore, usePostAdStore } from '@/stores';
import { useHomeCategories, useSubcategories } from '@/hooks';
import { colors, typography, spacing, borderRadius, shadows } from '@/theme';
import type { Category, SubCategory } from '@/types';

export default function PostAdScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { isAuthenticated } = useAuthStore();
  const {
    currentStep,
    selectedCategory,
    selectedSubcategory,
    setSelectedCategory,
    setSelectedSubcategory,
    goToNextStep,
    resetForm,
  } = usePostAdStore();

  const { data: categories, isLoading: categoriesLoading } = useHomeCategories();
  const { data: subcategories, isLoading: subcategoriesLoading } = useSubcategories(
    selectedCategory?.id || 0
  );

  // Redirect to login if not authenticated
  React.useEffect(() => {
    if (!isAuthenticated) {
      Alert.alert(
        'Login Required',
        'Please login to post an ad',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Login', onPress: () => router.push('/(auth)/login') },
        ]
      );
    }
  }, [isAuthenticated]);

  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category);
  };

  const handleSubcategorySelect = (subcategory: SubCategory) => {
    setSelectedSubcategory(subcategory);
    // Navigate to details step
    router.push('/(protected)/post-ad/details');
  };

  const renderCategoryItem = (category: Category) => (
    <TouchableOpacity
      key={category.id}
      style={[
        styles.categoryItem,
        selectedCategory?.id === category.id && styles.categoryItemSelected,
      ]}
      onPress={() => handleCategorySelect(category)}
    >
      {category.image ? (
        <Image
          source={{ uri: category.image }}
          style={styles.categoryImage}
          contentFit="contain"
        />
      ) : (
        <View style={styles.categoryImagePlaceholder}>
          <Ionicons name="folder-outline" size={24} color={colors.gray[400]} />
        </View>
      )}
      <Text
        style={[
          styles.categoryName,
          selectedCategory?.id === category.id && styles.categoryNameSelected,
        ]}
        numberOfLines={2}
      >
        {category.name}
      </Text>
    </TouchableOpacity>
  );

  const renderSubcategoryItem = (subcategory: SubCategory) => (
    <TouchableOpacity
      key={subcategory.id}
      style={styles.subcategoryItem}
      onPress={() => handleSubcategorySelect(subcategory)}
    >
      <Text style={styles.subcategoryName}>{subcategory.name}</Text>
      <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
    </TouchableOpacity>
  );

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.authRequired}>
          <Ionicons name="lock-closed-outline" size={64} color={colors.gray[300]} />
          <Text style={styles.authTitle}>Login Required</Text>
          <Text style={styles.authSubtitle}>
            Please login to post your ad
          </Text>
          <Button
            title="Login"
            onPress={() => router.push('/(auth)/login')}
            style={styles.authButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (categoriesLoading) {
    return <LoadingSpinner fullScreen text={t('common.loading')} />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('postAd.title')}</Text>
        <Text style={styles.subtitle}>{t('postAd.selectCategory')}</Text>
      </View>

      <View style={styles.content}>
        {/* Categories List */}
        <ScrollView
          style={styles.categoriesContainer}
          contentContainerStyle={styles.categoriesContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.categoriesGrid}>
            {categories?.map(renderCategoryItem)}
          </View>
        </ScrollView>

        {/* Subcategories Panel */}
        {selectedCategory && (
          <View style={styles.subcategoriesContainer}>
            <View style={styles.subcategoriesHeader}>
              <TouchableOpacity onPress={() => setSelectedCategory(null)}>
                <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
              </TouchableOpacity>
              <Text style={styles.subcategoriesTitle}>{selectedCategory.name}</Text>
            </View>
            {subcategoriesLoading ? (
              <LoadingSpinner />
            ) : (
              <ScrollView
                style={styles.subcategoriesList}
                showsVerticalScrollIndicator={false}
              >
                {subcategories?.map(renderSubcategoryItem)}
              </ScrollView>
            )}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    padding: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  title: {
    ...typography.h4,
    color: colors.text.primary,
    marginBottom: spacing[1],
  },
  subtitle: {
    ...typography.body,
    color: colors.text.secondary,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
  },
  categoriesContainer: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  categoriesContent: {
    padding: spacing[4],
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
  },
  categoryItem: {
    width: '30%',
    alignItems: 'center',
    padding: spacing[3],
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  categoryItemSelected: {
    borderWidth: 2,
    borderColor: colors.primary[500],
  },
  categoryImage: {
    width: 40,
    height: 40,
    marginBottom: spacing[2],
  },
  categoryImagePlaceholder: {
    width: 40,
    height: 40,
    marginBottom: spacing[2],
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gray[100],
    borderRadius: borderRadius.md,
  },
  categoryName: {
    ...typography.captionSmall,
    color: colors.text.primary,
    textAlign: 'center',
  },
  categoryNameSelected: {
    color: colors.primary[500],
    fontWeight: '600',
  },
  subcategoriesContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
    borderLeftWidth: 1,
    borderLeftColor: colors.border.light,
  },
  subcategoriesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  subcategoriesTitle: {
    ...typography.h6,
    color: colors.text.primary,
  },
  subcategoriesList: {
    flex: 1,
  },
  subcategoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  subcategoryName: {
    ...typography.body,
    color: colors.text.primary,
  },
  authRequired: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing[6],
  },
  authTitle: {
    ...typography.h4,
    color: colors.text.primary,
    marginTop: spacing[4],
    marginBottom: spacing[2],
  },
  authSubtitle: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing[4],
  },
  authButton: {
    minWidth: 120,
  },
});
