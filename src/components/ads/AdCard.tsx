import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, borderRadius, spacing, shadows } from '@/theme';
import { Badge } from '@/components/ui';
import type { AdListItem } from '@/types';
import { formatPrice, formatDate } from '@/utils/formatters';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - spacing[4] * 3) / 2;

interface AdCardProps {
  ad: AdListItem;
  variant?: 'grid' | 'list';
}

export const AdCard: React.FC<AdCardProps> = ({ ad, variant = 'grid' }) => {
  const router = useRouter();
  const { t } = useTranslation();

  const handlePress = () => {
    router.push(`/(protected)/ad/${ad.id}`);
  };

  const getBadgeVariant = () => {
    switch (ad.ad_type) {
      case 'super':
        return 'super';
      case 'top':
        return 'top';
      case 'urgent':
        return 'urgent';
      default:
        return undefined;
    }
  };

  const badgeVariant = getBadgeVariant();

  if (variant === 'list') {
    return (
      <TouchableOpacity style={styles.listContainer} onPress={handlePress} activeOpacity={0.7}>
        <View style={styles.listImageContainer}>
          <Image
            source={{ uri: ad.main_image }}
            style={styles.listImage}
            contentFit="cover"
            transition={200}
          />
          {badgeVariant && (
            <Badge
              text={ad.ad_type.toUpperCase()}
              variant={badgeVariant}
              size="sm"
              style={styles.listBadge}
            />
          )}
        </View>
        <View style={styles.listContent}>
          <Text style={styles.listTitle} numberOfLines={2}>
            {ad.title}
          </Text>
          <Text style={styles.price}>{formatPrice(ad.price)}</Text>
          <View style={styles.metaRow}>
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={12} color={colors.primary[500]} />
              <Text style={styles.location}>
                {ad.city?.name || ad.district?.name || '-'}
              </Text>
            </View>
            <Text style={styles.date}>{formatDate(ad.created_at)}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.gridContainer} onPress={handlePress} activeOpacity={0.8}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: ad.main_image }}
          style={styles.gridImage}
          contentFit="cover"
          transition={200}
        />
        {badgeVariant && (
          <Badge
            text={ad.ad_type.toUpperCase()}
            variant={badgeVariant}
            size="sm"
            style={styles.imageBadge}
          />
        )}
      </View>
      <View style={styles.gridContent}>
        <Text style={styles.price}>{formatPrice(ad.price)}</Text>
        <Text style={styles.gridTitle} numberOfLines={2}>
          {ad.title}
        </Text>
        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={12} color={colors.primary[500]} />
          <Text style={styles.location} numberOfLines={1}>
            {ad.city?.name || ad.district?.name || '-'}
          </Text>
          <Text style={styles.dateSmall}>{formatDate(ad.created_at)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // Grid styles
  gridContainer: {
    width: CARD_WIDTH,
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.sm,
  },
  imageContainer: {
    position: 'relative',
    backgroundColor: colors.gray[100],
  },
  gridImage: {
    width: '100%',
    height: CARD_WIDTH * 0.75,
  },
  imageBadge: {
    position: 'absolute',
    top: spacing[2],
    left: spacing[2],
  },
  gridContent: {
    padding: spacing[3],
  },
  gridTitle: {
    ...typography.bodySmall,
    color: colors.text.primary,
    marginBottom: spacing[2],
    lineHeight: 18,
  },

  // List styles
  listContainer: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border.light,
    marginBottom: spacing[3],
    ...shadows.sm,
  },
  listImageContainer: {
    position: 'relative',
  },
  listImage: {
    width: 120,
    height: 100,
    backgroundColor: colors.gray[100],
  },
  listBadge: {
    position: 'absolute',
    top: spacing[2],
    left: spacing[2],
  },
  listContent: {
    flex: 1,
    padding: spacing[3],
    justifyContent: 'space-between',
  },
  listTitle: {
    ...typography.body,
    color: colors.text.primary,
    fontWeight: '500',
    marginBottom: spacing[1],
  },

  // Shared styles
  price: {
    ...typography.labelLarge,
    color: colors.primary[600],
    fontWeight: '700',
    marginBottom: spacing[1],
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
    flex: 1,
  },
  location: {
    ...typography.caption,
    color: colors.primary[500],
    flex: 1,
  },
  date: {
    ...typography.caption,
    color: colors.text.tertiary,
  },
  dateSmall: {
    ...typography.captionSmall,
    color: colors.text.tertiary,
  },
});

export default AdCard;
