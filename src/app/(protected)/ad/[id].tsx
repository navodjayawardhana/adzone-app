import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Linking,
  Share,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolate,
} from 'react-native-reanimated';

import { Button, Card, Badge, LoadingSpinner } from '@/components/ui';
import { AdCard } from '@/components/ads';
import { useAdDetails, useRelatedAds } from '@/hooks';
import { colors, typography, spacing, borderRadius } from '@/theme';
import { formatPrice, formatDate, getAdTypeBadgeColor } from '@/utils/formatters';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const IMAGE_HEIGHT = 300;

export default function AdDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const scrollY = useSharedValue(0);

  const { data: ad, isLoading, error } = useAdDetails(Number(id));
  const { data: relatedAds } = useRelatedAds(Number(id));

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const headerAnimatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      scrollY.value,
      [0, IMAGE_HEIGHT - 100],
      [0, 1]
    );
    return { opacity };
  });

  const handleCall = () => {
    if (ad?.user?.phone) {
      Linking.openURL(`tel:${ad.user.phone}`);
    }
  };

  const handleWhatsApp = () => {
    if (ad?.user?.phone) {
      const message = encodeURIComponent(`Hi, I'm interested in your ad: ${ad.title}`);
      Linking.openURL(`whatsapp://send?phone=${ad.user.phone}&text=${message}`);
    }
  };

  const handleShare = async () => {
    if (!ad) return;
    try {
      await Share.share({
        message: `Check out this ad: ${ad.title} - ${formatPrice(ad.price)}`,
        title: ad.title,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleImageScroll = (event: any) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffset / SCREEN_WIDTH);
    setCurrentImageIndex(index);
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen text={t('common.loading')} />;
  }

  if (error || !ad) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={colors.error[500]} />
          <Text style={styles.errorText}>{t('common.error')}</Text>
          <Button title={t('common.retry')} onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  const images = ad.images && ad.images.length > 0
    ? ad.images
    : [{ id: 0, image: ad.main_image }];

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Animated Header */}
      <Animated.View style={[styles.animatedHeader, headerAnimatedStyle]}>
        <SafeAreaView edges={['top']} style={styles.headerSafeArea}>
          <View style={styles.headerContent}>
            <TouchableOpacity style={styles.headerButton} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
            </TouchableOpacity>
            <Text style={styles.headerTitle} numberOfLines={1}>{ad.title}</Text>
            <TouchableOpacity style={styles.headerButton} onPress={handleShare}>
              <Ionicons name="share-outline" size={24} color={colors.text.primary} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Animated.View>

      {/* Floating Back Button */}
      <SafeAreaView edges={['top']} style={styles.floatingButtonContainer}>
        <TouchableOpacity style={styles.floatingButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.white} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.floatingButton} onPress={handleShare}>
          <Ionicons name="share-outline" size={24} color={colors.white} />
        </TouchableOpacity>
      </SafeAreaView>

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        {/* Image Gallery */}
        <View style={styles.imageContainer}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={handleImageScroll}
            scrollEventThrottle={16}
          >
            {images.map((img, index) => (
              <Image
                key={img.id || index}
                source={{ uri: img.image }}
                style={styles.image}
                contentFit="cover"
              />
            ))}
          </ScrollView>

          {/* Image Indicators */}
          {images.length > 1 && (
            <View style={styles.imageIndicators}>
              {images.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.indicator,
                    currentImageIndex === index && styles.indicatorActive,
                  ]}
                />
              ))}
            </View>
          )}

          {/* Ad Type Badge */}
          {ad.ad_type && ad.ad_type !== 'free' && (
            <View style={styles.badgeContainer}>
              <Badge
                label={ad.ad_type.toUpperCase()}
                color={getAdTypeBadgeColor(ad.ad_type)}
              />
            </View>
          )}
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Title & Price */}
          <View style={styles.titleSection}>
            <Text style={styles.title}>{ad.title}</Text>
            <Text style={styles.price}>{formatPrice(ad.price)}</Text>
          </View>

          {/* Location & Date */}
          <View style={styles.metaSection}>
            <View style={styles.metaItem}>
              <Ionicons name="location-outline" size={16} color={colors.text.secondary} />
              <Text style={styles.metaText}>
                {ad.district?.name || 'Unknown Location'}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={16} color={colors.text.secondary} />
              <Text style={styles.metaText}>{formatDate(ad.created_at)}</Text>
            </View>
          </View>

          {/* Description */}
          <Card style={styles.descriptionCard}>
            <Text style={styles.sectionTitle}>{t('adDetails.description')}</Text>
            <Text style={styles.description}>{ad.description}</Text>
          </Card>

          {/* Details */}
          {(ad.brand || ad.condition || ad.year) && (
            <Card style={styles.detailsCard}>
              <Text style={styles.sectionTitle}>{t('adDetails.details')}</Text>
              <View style={styles.detailsGrid}>
                {ad.brand && (
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>{t('adDetails.brand')}</Text>
                    <Text style={styles.detailValue}>{ad.brand.name}</Text>
                  </View>
                )}
                {ad.condition && (
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>{t('adDetails.condition')}</Text>
                    <Text style={styles.detailValue}>{ad.condition}</Text>
                  </View>
                )}
                {ad.year && (
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>{t('adDetails.year')}</Text>
                    <Text style={styles.detailValue}>{ad.year}</Text>
                  </View>
                )}
              </View>
            </Card>
          )}

          {/* Seller Info */}
          <Card style={styles.sellerCard}>
            <Text style={styles.sectionTitle}>{t('adDetails.sellerInfo')}</Text>
            <View style={styles.sellerInfo}>
              {ad.user?.profile_image ? (
                <Image
                  source={{ uri: ad.user.profile_image }}
                  style={styles.sellerAvatar}
                  contentFit="cover"
                />
              ) : (
                <View style={styles.sellerAvatarPlaceholder}>
                  <Ionicons name="person" size={24} color={colors.gray[400]} />
                </View>
              )}
              <View style={styles.sellerDetails}>
                <Text style={styles.sellerName}>{ad.user?.name || 'Unknown Seller'}</Text>
                <Text style={styles.sellerMember}>
                  {t('adDetails.memberSince')} {formatDate(ad.user?.created_at || '')}
                </Text>
              </View>
            </View>
          </Card>

          {/* Related Ads */}
          {relatedAds && relatedAds.length > 0 && (
            <View style={styles.relatedSection}>
              <Text style={styles.sectionTitle}>{t('adDetails.relatedAds')}</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.relatedList}
              >
                {relatedAds.map((relatedAd) => (
                  <View key={relatedAd.id} style={styles.relatedCard}>
                    <AdCard ad={relatedAd} variant="grid" />
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Bottom Spacing */}
          <View style={{ height: 100 }} />
        </View>
      </Animated.ScrollView>

      {/* Contact Buttons */}
      <SafeAreaView edges={['bottom']} style={styles.contactBar}>
        <TouchableOpacity style={styles.contactButton} onPress={handleCall}>
          <Ionicons name="call" size={20} color={colors.white} />
          <Text style={styles.contactButtonText}>{t('adDetails.call')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.contactButton, styles.whatsappButton]} onPress={handleWhatsApp}>
          <Ionicons name="logo-whatsapp" size={20} color={colors.white} />
          <Text style={styles.contactButtonText}>{t('adDetails.whatsapp')}</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  animatedHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  headerSafeArea: {
    backgroundColor: 'transparent',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  headerButton: {
    padding: spacing[2],
  },
  headerTitle: {
    ...typography.h6,
    color: colors.text.primary,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: spacing[2],
  },
  floatingButtonContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingTop: spacing[2],
    zIndex: 5,
  },
  floatingButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageContainer: {
    height: IMAGE_HEIGHT,
    backgroundColor: colors.gray[100],
  },
  image: {
    width: SCREEN_WIDTH,
    height: IMAGE_HEIGHT,
  },
  imageIndicators: {
    position: 'absolute',
    bottom: spacing[4],
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing[2],
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  indicatorActive: {
    backgroundColor: colors.white,
    width: 24,
  },
  badgeContainer: {
    position: 'absolute',
    top: spacing[4],
    left: spacing[4],
  },
  content: {
    padding: spacing[4],
  },
  titleSection: {
    marginBottom: spacing[3],
  },
  title: {
    ...typography.h4,
    color: colors.text.primary,
    marginBottom: spacing[2],
  },
  price: {
    ...typography.h3,
    color: colors.primary[600],
  },
  metaSection: {
    flexDirection: 'row',
    gap: spacing[4],
    marginBottom: spacing[4],
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
  },
  metaText: {
    ...typography.bodySmall,
    color: colors.text.secondary,
  },
  descriptionCard: {
    marginBottom: spacing[4],
  },
  sectionTitle: {
    ...typography.h6,
    color: colors.text.primary,
    marginBottom: spacing[3],
  },
  description: {
    ...typography.body,
    color: colors.text.secondary,
    lineHeight: 24,
  },
  detailsCard: {
    marginBottom: spacing[4],
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[4],
  },
  detailItem: {
    minWidth: '40%',
  },
  detailLabel: {
    ...typography.caption,
    color: colors.text.tertiary,
    marginBottom: spacing[1],
  },
  detailValue: {
    ...typography.body,
    color: colors.text.primary,
  },
  sellerCard: {
    marginBottom: spacing[4],
  },
  sellerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  sellerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  sellerAvatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  sellerDetails: {
    flex: 1,
  },
  sellerName: {
    ...typography.label,
    color: colors.text.primary,
    marginBottom: spacing[1],
  },
  sellerMember: {
    ...typography.caption,
    color: colors.text.tertiary,
  },
  relatedSection: {
    marginTop: spacing[4],
  },
  relatedList: {
    paddingVertical: spacing[2],
    gap: spacing[3],
  },
  relatedCard: {
    width: 160,
  },
  contactBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: spacing[3],
    padding: spacing[4],
    backgroundColor: colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  contactButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    paddingVertical: spacing[3],
    backgroundColor: colors.primary[500],
    borderRadius: borderRadius.lg,
  },
  whatsappButton: {
    backgroundColor: '#25D366',
  },
  contactButtonText: {
    ...typography.label,
    color: colors.white,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing[6],
    gap: spacing[4],
  },
  errorText: {
    ...typography.h5,
    color: colors.text.primary,
  },
});
