import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Button, Card, Badge, LoadingSpinner } from '@/components/ui';
import { useAuthStore } from '@/stores';
import { useMembershipPlans } from '@/hooks';
import { colors, typography, spacing, borderRadius, shadows } from '@/theme';
import { formatPrice } from '@/utils/formatters';

export default function MembershipScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const { data: plans, isLoading } = useMembershipPlans();

  const currentPlan = user?.membership_plan;

  const handleSelectPlan = (plan: any) => {
    if (currentPlan?.id === plan.id) {
      Alert.alert(t('membership.alreadyActive'), t('membership.alreadyActiveMessage'));
      return;
    }

    Alert.alert(
      t('membership.upgradePlan'),
      t('membership.upgradeConfirm', { plan: plan.name }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('membership.upgrade'),
          onPress: () => {
            // Navigate to payment or handle upgrade
            Alert.alert(t('common.success'), t('membership.upgradeSuccess'));
          },
        },
      ]
    );
  };

  const getPlanColor = (type: string) => {
    switch (type) {
      case 'premium':
        return colors.warning[500];
      case 'business':
        return colors.primary[500];
      case 'enterprise':
        return colors.secondary[500];
      default:
        return colors.gray[500];
    }
  };

  const getPlanIcon = (type: string) => {
    switch (type) {
      case 'premium':
        return 'star';
      case 'business':
        return 'briefcase';
      case 'enterprise':
        return 'business';
      default:
        return 'person';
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
          headerTitle: t('membership.title'),
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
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
        {/* Current Plan */}
        <Card style={styles.currentPlanCard}>
          <View style={styles.currentPlanHeader}>
            <View
              style={[
                styles.planIconLarge,
                { backgroundColor: `${getPlanColor(currentPlan?.type || 'free')}20` },
              ]}
            >
              <Ionicons
                name={getPlanIcon(currentPlan?.type || 'free') as any}
                size={32}
                color={getPlanColor(currentPlan?.type || 'free')}
              />
            </View>
            <View style={styles.currentPlanInfo}>
              <Text style={styles.currentPlanLabel}>{t('membership.currentPlan')}</Text>
              <Text style={styles.currentPlanName}>
                {currentPlan?.name || t('membership.freePlan')}
              </Text>
              {currentPlan?.expires_at && (
                <Text style={styles.currentPlanExpiry}>
                  {t('membership.expiresOn')} {new Date(currentPlan.expires_at).toLocaleDateString()}
                </Text>
              )}
            </View>
          </View>

          {currentPlan && (
            <View style={styles.currentPlanStats}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{currentPlan.ads_limit || 'Unlimited'}</Text>
                <Text style={styles.statLabel}>{t('membership.adsLimit')}</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{currentPlan.featured_ads || 0}</Text>
                <Text style={styles.statLabel}>{t('membership.featuredAds')}</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{currentPlan.duration || 30}</Text>
                <Text style={styles.statLabel}>{t('membership.daysLeft')}</Text>
              </View>
            </View>
          )}
        </Card>

        {/* Available Plans */}
        <Text style={styles.sectionTitle}>{t('membership.availablePlans')}</Text>

        {plans?.map((plan) => (
          <TouchableOpacity
            key={plan.id}
            style={[
              styles.planCard,
              currentPlan?.id === plan.id && styles.planCardActive,
            ]}
            onPress={() => handleSelectPlan(plan)}
            disabled={currentPlan?.id === plan.id}
          >
            {plan.is_popular && (
              <View style={styles.popularBadge}>
                <Text style={styles.popularBadgeText}>{t('membership.popular')}</Text>
              </View>
            )}

            <View style={styles.planHeader}>
              <View
                style={[
                  styles.planIcon,
                  { backgroundColor: `${getPlanColor(plan.type)}20` },
                ]}
              >
                <Ionicons
                  name={getPlanIcon(plan.type) as any}
                  size={24}
                  color={getPlanColor(plan.type)}
                />
              </View>
              <View style={styles.planInfo}>
                <Text style={styles.planName}>{plan.name}</Text>
                <Text style={[styles.planPrice, { color: getPlanColor(plan.type) }]}>
                  {formatPrice(plan.price)}
                  <Text style={styles.planDuration}> / {plan.duration} {t('membership.days')}</Text>
                </Text>
              </View>
              {currentPlan?.id === plan.id && (
                <Badge label={t('membership.active')} color={colors.success[500]} />
              )}
            </View>

            <View style={styles.planFeatures}>
              {plan.features?.map((feature: string, index: number) => (
                <View key={index} style={styles.featureItem}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.success[500]} />
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>

            {currentPlan?.id !== plan.id && (
              <Button
                title={t('membership.selectPlan')}
                variant="outline"
                onPress={() => handleSelectPlan(plan)}
                style={styles.selectButton}
              />
            )}
          </TouchableOpacity>
        ))}

        {/* FAQ Section */}
        <Card style={styles.faqCard}>
          <Text style={styles.faqTitle}>{t('membership.faq')}</Text>

          <View style={styles.faqItem}>
            <Text style={styles.faqQuestion}>{t('membership.faq1Question')}</Text>
            <Text style={styles.faqAnswer}>{t('membership.faq1Answer')}</Text>
          </View>

          <View style={styles.faqItem}>
            <Text style={styles.faqQuestion}>{t('membership.faq2Question')}</Text>
            <Text style={styles.faqAnswer}>{t('membership.faq2Answer')}</Text>
          </View>

          <View style={styles.faqItem}>
            <Text style={styles.faqQuestion}>{t('membership.faq3Question')}</Text>
            <Text style={styles.faqAnswer}>{t('membership.faq3Answer')}</Text>
          </View>
        </Card>
      </ScrollView>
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
    paddingBottom: spacing[10],
  },
  currentPlanCard: {
    marginBottom: spacing[6],
  },
  currentPlanHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    marginBottom: spacing[4],
  },
  planIconLarge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentPlanInfo: {
    flex: 1,
  },
  currentPlanLabel: {
    ...typography.caption,
    color: colors.text.tertiary,
    marginBottom: spacing[1],
  },
  currentPlanName: {
    ...typography.h4,
    color: colors.text.primary,
  },
  currentPlanExpiry: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: spacing[1],
  },
  currentPlanStats: {
    flexDirection: 'row',
    paddingTop: spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    ...typography.h5,
    color: colors.text.primary,
    marginBottom: spacing[1],
  },
  statLabel: {
    ...typography.caption,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.border.light,
  },
  sectionTitle: {
    ...typography.h6,
    color: colors.text.primary,
    marginBottom: spacing[3],
  },
  planCard: {
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[3],
    borderWidth: 2,
    borderColor: colors.border.light,
    ...shadows.sm,
  },
  planCardActive: {
    borderColor: colors.success[500],
  },
  popularBadge: {
    position: 'absolute',
    top: -1,
    right: spacing[4],
    backgroundColor: colors.warning[500],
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
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  planIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  planInfo: {
    flex: 1,
  },
  planName: {
    ...typography.label,
    color: colors.text.primary,
    marginBottom: spacing[1],
  },
  planPrice: {
    ...typography.h5,
  },
  planDuration: {
    ...typography.body,
    color: colors.text.tertiary,
  },
  planFeatures: {
    gap: spacing[2],
    marginBottom: spacing[4],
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
  selectButton: {
    marginTop: spacing[2],
  },
  faqCard: {
    marginTop: spacing[6],
  },
  faqTitle: {
    ...typography.h6,
    color: colors.text.primary,
    marginBottom: spacing[4],
  },
  faqItem: {
    marginBottom: spacing[4],
  },
  faqQuestion: {
    ...typography.label,
    color: colors.text.primary,
    marginBottom: spacing[1],
  },
  faqAnswer: {
    ...typography.body,
    color: colors.text.secondary,
    lineHeight: 22,
  },
});
