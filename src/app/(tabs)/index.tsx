import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';

import { SearchBar } from '@/components/common';
import { BannerCarousel, CategoryGrid, AdSection } from '@/components/home';
import { LoadingSpinner } from '@/components/ui';
import { useHomeCategories, useTopBottomBanners, useSuperAds, useTopAds, useLatestAds } from '@/hooks';
import { colors, spacing, typography, borderRadius, shadows } from '@/theme';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();

  const { data: categories, isLoading: categoriesLoading, refetch: refetchCategories } = useHomeCategories();
  const { data: banners, isLoading: bannersLoading, refetch: refetchBanners } = useTopBottomBanners();
  const { data: superAds, isLoading: superAdsLoading, refetch: refetchSuperAds } = useSuperAds();
  const { data: topAds, isLoading: topAdsLoading, refetch: refetchTopAds } = useTopAds();
  const { data: latestAds, isLoading: latestAdsLoading, refetch: refetchLatestAds } = useLatestAds();

  const [refreshing, setRefreshing] = React.useState(false);

  const isLoading = categoriesLoading || bannersLoading || superAdsLoading || topAdsLoading || latestAdsLoading;

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      refetchCategories(),
      refetchBanners(),
      refetchSuperAds(),
      refetchTopAds(),
      refetchLatestAds(),
    ]);
    setRefreshing(false);
  };

  const handleSearchPress = () => {
    router.push('/(tabs)/browse');
  };

  const handlePostAdPress = () => {
    router.push('/(tabs)/post-ad');
  };

  const handleChatPress = () => {
    // Navigate to chat/messages
  };

  // Get category icon based on name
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

  if (isLoading && !refreshing) {
    return <LoadingSpinner fullScreen text={t('common.loading')} />;
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary[900]} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary[500]]}
            tintColor={colors.primary[500]}
          />
        }
      >
        {/* Hero Section with Gradient */}
        <LinearGradient
          colors={[colors.primary[900], colors.primary[500], colors.primary[300]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.heroSection}
        >
          {/* Header */}
          <SafeAreaView edges={['top']} style={styles.headerContainer}>
            <View style={styles.header}>
              <View style={styles.logoContainer}>
                <Text style={styles.logoText}>AdZone</Text>
                <Text style={styles.logoSubtext}>.space</Text>
              </View>
              <View style={styles.headerActions}>
                <TouchableOpacity style={styles.headerButton} onPress={handleChatPress}>
                  <Ionicons name="chatbubble-outline" size={22} color={colors.white} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.postAdButton}
                  onPress={handlePostAdPress}
                >
                  <Ionicons name="add" size={18} color={colors.primary[900]} />
                  <Text style={styles.postAdText}>{t('tabs.postAd')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </SafeAreaView>

          {/* Hero Content */}
          <View style={styles.heroContent}>
            <Text style={styles.heroTitle}>{t('home.findEverything')}</Text>
            <Text style={styles.heroSubtitle}>{t('home.buyAndSell')}</Text>
          </View>

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <View style={styles.searchWrapper}>
              <Ionicons
                name="search"
                size={20}
                color={colors.gray[400]}
                style={styles.searchIcon}
              />
              <TouchableOpacity
                style={styles.searchInput}
                onPress={handleSearchPress}
                activeOpacity={0.7}
              >
                <Text style={styles.searchPlaceholder}>
                  {t('home.searchPlaceholder')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.searchButton}>
                <Ionicons name="search" size={20} color={colors.white} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Quick Category Icons */}
          <View style={styles.quickCategories}>
            {categories?.slice(0, 4).map((category) => {
              const imageSource = category.image || category.icon;
              return (
                <TouchableOpacity
                  key={category.id}
                  style={styles.quickCategoryItem}
                  onPress={() => router.push({
                    pathname: '/(tabs)/browse',
                    params: { category_id: category.id },
                  })}
                >
                  <View style={styles.quickCategoryIcon}>
                    {imageSource ? (
                      <Image
                        source={{ uri: imageSource }}
                        style={styles.quickCategoryImage}
                        contentFit="contain"
                        transition={200}
                      />
                    ) : (
                      <Ionicons
                        name={getCategoryIcon(category.name)}
                        size={24}
                        color={colors.primary[500]}
                      />
                    )}
                  </View>
                  <Text style={styles.quickCategoryText} numberOfLines={1}>
                    {category.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </LinearGradient>

        {/* Main Content */}
        <View style={styles.mainContent}>
          {/* Banner Carousel */}
          {banners && banners.length > 0 && (
            <BannerCarousel banners={banners} />
          )}

          {/* Categories */}
          {categories && categories.length > 0 && (
            <CategoryGrid categories={categories} />
          )}

          {/* Super Ads */}
          <AdSection
            title={t('home.superAds')}
            ads={superAds || []}
            emptyMessage={t('home.noSuperAds')}
          />

          {/* Top Ads */}
          <AdSection
            title={t('home.topAds')}
            ads={topAds || []}
            emptyMessage={t('home.noTopAds')}
          />

          {/* Latest Ads */}
          <AdSection
            title={t('home.latestAds')}
            ads={latestAds || []}
            onViewAllPress={() => router.push('/(tabs)/browse')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing[20],
  },

  // Hero Section
  heroSection: {
    paddingBottom: spacing[6],
  },
  headerContainer: {
    paddingHorizontal: spacing[4],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing[3],
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  logoText: {
    ...typography.h4,
    color: colors.white,
    fontWeight: '700',
  },
  logoSubtext: {
    ...typography.label,
    color: colors.primary[300],
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  postAdButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.secondary[400],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.md,
    gap: spacing[1],
  },
  postAdText: {
    ...typography.labelSmall,
    color: colors.primary[900],
    fontWeight: '700',
    textTransform: 'uppercase',
  },

  // Hero Content
  heroContent: {
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[4],
  },
  heroTitle: {
    ...typography.h3,
    color: colors.white,
    textAlign: 'center',
    marginBottom: spacing[2],
  },
  heroSubtitle: {
    ...typography.body,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },

  // Search Bar
  searchContainer: {
    paddingHorizontal: spacing[4],
    marginBottom: spacing[4],
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    paddingLeft: spacing[3],
    overflow: 'hidden',
    ...shadows.lg,
  },
  searchIcon: {
    marginRight: spacing[2],
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing[3],
  },
  searchPlaceholder: {
    ...typography.body,
    color: colors.gray[400],
  },
  searchButton: {
    backgroundColor: colors.primary[900],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    marginLeft: spacing[2],
  },

  // Quick Categories
  quickCategories: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: spacing[4],
    paddingTop: spacing[2],
  },
  quickCategoryItem: {
    alignItems: 'center',
    width: (width - spacing[4] * 2) / 4 - spacing[2],
  },
  quickCategoryIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[2],
    ...shadows.md,
  },
  quickCategoryImage: {
    width: 32,
    height: 32,
  },
  quickCategoryText: {
    ...typography.captionSmall,
    color: colors.white,
    textAlign: 'center',
  },

  // Main Content
  mainContent: {
    marginTop: -spacing[4],
    backgroundColor: colors.background.secondary,
    borderTopLeftRadius: borderRadius['2xl'],
    borderTopRightRadius: borderRadius['2xl'],
    paddingTop: spacing[4],
  },
});
