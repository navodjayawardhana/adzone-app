import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Button, Card, Badge, LoadingSpinner } from '@/components/ui';
import { usePostAdStore } from '@/stores';
import { usePackages } from '@/hooks';
import { colors, typography, spacing, borderRadius, shadows } from '@/theme';
import { formatPrice } from '@/utils/formatters';

export default function PostAdPackageScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { selectedPackage, setSelectedPackage, goToNextStep, goToPreviousStep } = usePostAdStore();
  const { data: packages, isLoading } = usePackages();

  const handleBack = () => {
    goToPreviousStep();
    router.back();
  };

  const handleNext = () => {
    if (!selectedPackage) return;
    goToNextStep();
    router.push('/(protected)/post-ad/payment');
  };

  const handleSelectPackage = (pkg: typeof packages[0]) => {
    setSelectedPackage(pkg);
  };

  const getPackageIcon = (type: string) => {
    switch (type) {
      case 'super':
        return 'star';
      case 'top':
        return 'trending-up';
      case 'bump':
        return 'arrow-up-circle';
      default:
        return 'pricetag';
    }
  };

  const getPackageColor = (type: string) => {
    switch (type) {
      case 'super':
        return colors.adType.super;
      case 'top':
        return colors.adType.top;
      case 'bump':
        return colors.warning[500];
      default:
        return colors.primary[500];
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen text={t('common.loading')} />;
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: t('postAd.selectPackage'),
          headerLeft: () => (
            <TouchableOpacity onPress={handleBack} style={styles.headerButton}>
              <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Step Indicator */}
        <View style={styles.stepIndicator}>
          <View style={[styles.step, styles.stepCompleted]}>
            <Ionicons name="checkmark" size={16} color={colors.white} />
          </View>
          <View style={[styles.stepLine, styles.stepLineCompleted]} />
          <View style={[styles.step, styles.stepCompleted]}>
            <Ionicons name="checkmark" size={16} color={colors.white} />
          </View>
          <View style={[styles.stepLine, styles.stepLineCompleted]} />
          <View style={[styles.step, styles.stepActive]}>
            <Text style={styles.stepNumber}>3</Text>
          </View>
          <View style={styles.stepLine} />
          <View style={styles.step}>
            <Text style={styles.stepNumber}>4</Text>
          </View>
        </View>

        {/* Free Option */}
        <TouchableOpacity
          style={[
            styles.packageCard,
            !selectedPackage && styles.packageCardSelected,
          ]}
          onPress={() => setSelectedPackage(null)}
        >
          <View style={styles.packageHeader}>
            <View style={[styles.packageIcon, { backgroundColor: colors.gray[100] }]}>
              <Ionicons name="pricetag-outline" size={24} color={colors.gray[500]} />
            </View>
            <View style={styles.packageInfo}>
              <Text style={styles.packageName}>{t('postAd.freeAd')}</Text>
              <Text style={styles.packagePrice}>{t('postAd.free')}</Text>
            </View>
            <View style={[styles.radioButton, !selectedPackage && styles.radioButtonSelected]}>
              {!selectedPackage && <View style={styles.radioButtonInner} />}
            </View>
          </View>
          <View style={styles.packageFeatures}>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success[500]} />
              <Text style={styles.featureText}>{t('postAd.freeFeature1')}</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success[500]} />
              <Text style={styles.featureText}>{t('postAd.freeFeature2')}</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Premium Packages */}
        <Text style={styles.sectionTitle}>{t('postAd.premiumPackages')}</Text>

        {packages?.map((pkg) => (
          <TouchableOpacity
            key={pkg.id}
            style={[
              styles.packageCard,
              selectedPackage?.id === pkg.id && styles.packageCardSelected,
              { borderColor: getPackageColor(pkg.type) },
            ]}
            onPress={() => handleSelectPackage(pkg)}
          >
            {pkg.is_popular && (
              <View style={[styles.popularBadge, { backgroundColor: getPackageColor(pkg.type) }]}>
                <Text style={styles.popularBadgeText}>{t('postAd.popular')}</Text>
              </View>
            )}

            <View style={styles.packageHeader}>
              <View style={[styles.packageIcon, { backgroundColor: `${getPackageColor(pkg.type)}20` }]}>
                <Ionicons
                  name={getPackageIcon(pkg.type) as any}
                  size={24}
                  color={getPackageColor(pkg.type)}
                />
              </View>
              <View style={styles.packageInfo}>
                <Text style={styles.packageName}>{pkg.name}</Text>
                <Text style={[styles.packagePrice, { color: getPackageColor(pkg.type) }]}>
                  {formatPrice(pkg.price)}
                </Text>
                <Text style={styles.packageDuration}>
                  {pkg.duration} {t('postAd.days')}
                </Text>
              </View>
              <View
                style={[
                  styles.radioButton,
                  selectedPackage?.id === pkg.id && styles.radioButtonSelected,
                  selectedPackage?.id === pkg.id && { borderColor: getPackageColor(pkg.type) },
                ]}
              >
                {selectedPackage?.id === pkg.id && (
                  <View style={[styles.radioButtonInner, { backgroundColor: getPackageColor(pkg.type) }]} />
                )}
              </View>
            </View>

            <View style={styles.packageFeatures}>
              {pkg.features?.map((feature, index) => (
                <View key={index} style={styles.featureItem}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.success[500]} />
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>
          </TouchableOpacity>
        ))}

        {/* Package Benefits Info */}
        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="information-circle" size={20} color={colors.info[500]} />
            <Text style={styles.infoText}>{t('postAd.packageBenefitsInfo')}</Text>
          </View>
        </Card>
      </ScrollView>

      {/* Bottom Button */}
      <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
        <View style={styles.bottomContent}>
          {selectedPackage && (
            <View style={styles.selectedInfo}>
              <Text style={styles.selectedLabel}>{t('postAd.selected')}:</Text>
              <Text style={styles.selectedValue}>
                {selectedPackage.name} - {formatPrice(selectedPackage.price)}
              </Text>
            </View>
          )}
          <Button
            title={selectedPackage ? t('postAd.proceedToPayment') : t('postAd.postFreeAd')}
            onPress={handleNext}
            fullWidth
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  headerButton: {
    padding: spacing[2],
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    paddingBottom: spacing[6],
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[6],
  },
  step: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.gray[200],
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepActive: {
    backgroundColor: colors.primary[500],
  },
  stepCompleted: {
    backgroundColor: colors.success[500],
  },
  stepNumber: {
    ...typography.labelSmall,
    color: colors.white,
  },
  stepLine: {
    width: 40,
    height: 2,
    backgroundColor: colors.gray[200],
    marginHorizontal: spacing[1],
  },
  stepLineCompleted: {
    backgroundColor: colors.success[500],
  },
  sectionTitle: {
    ...typography.h6,
    color: colors.text.primary,
    marginTop: spacing[4],
    marginBottom: spacing[3],
  },
  packageCard: {
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[3],
    borderWidth: 2,
    borderColor: colors.border.light,
    ...shadows.sm,
  },
  packageCardSelected: {
    borderColor: colors.primary[500],
  },
  popularBadge: {
    position: 'absolute',
    top: -1,
    right: spacing[4],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderBottomLeftRadius: borderRadius.md,
    borderBottomRightRadius: borderRadius.md,
  },
  popularBadgeText: {
    ...typography.captionSmall,
    color: colors.white,
    fontWeight: '600',
  },
  packageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  packageIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  packageInfo: {
    flex: 1,
  },
  packageName: {
    ...typography.label,
    color: colors.text.primary,
    marginBottom: spacing[1],
  },
  packagePrice: {
    ...typography.h5,
    color: colors.primary[600],
  },
  packageDuration: {
    ...typography.caption,
    color: colors.text.tertiary,
  },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.gray[300],
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonSelected: {
    borderColor: colors.primary[500],
  },
  radioButtonInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary[500],
  },
  packageFeatures: {
    gap: spacing[2],
    paddingLeft: spacing[2],
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  featureText: {
    ...typography.bodySmall,
    color: colors.text.secondary,
    flex: 1,
  },
  infoCard: {
    marginTop: spacing[4],
    backgroundColor: colors.info[50],
    borderWidth: 1,
    borderColor: colors.info[200],
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[2],
  },
  infoText: {
    ...typography.bodySmall,
    color: colors.info[700],
    flex: 1,
  },
  bottomBar: {
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    backgroundColor: colors.background.primary,
  },
  bottomContent: {
    padding: spacing[4],
  },
  selectedInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing[3],
  },
  selectedLabel: {
    ...typography.body,
    color: colors.text.secondary,
  },
  selectedValue: {
    ...typography.label,
    color: colors.primary[600],
  },
});
