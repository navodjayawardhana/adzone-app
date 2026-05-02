import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';

import { Button, Card, LoadingSpinner } from '@/components/ui';
import { usePostAdStore, useAuthStore } from '@/stores';
import { useCreateAd } from '@/hooks';
import { colors, typography, spacing, borderRadius, shadows } from '@/theme';
import { formatPrice } from '@/utils/formatters';

type PaymentMethod = 'card' | 'bank' | 'wallet';

export default function PostAdPaymentScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const {
    selectedCategory,
    selectedSubcategory,
    adDetails,
    images,
    selectedPackage,
    goToPreviousStep,
    resetForm,
  } = usePostAdStore();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [isProcessing, setIsProcessing] = useState(false);

  const createAdMutation = useCreateAd();

  const handleBack = () => {
    goToPreviousStep();
    router.back();
  };

  const handleSubmit = async () => {
    setIsProcessing(true);

    try {
      // Prepare ad data
      const adData = {
        category_id: selectedCategory?.id,
        sub_category_id: selectedSubcategory?.id,
        title: adDetails.title,
        description: adDetails.description,
        price: adDetails.price,
        condition: adDetails.condition,
        district_id: adDetails.district_id,
        brand_id: adDetails.brand_id,
        year: adDetails.year,
        negotiable: adDetails.negotiable,
        images: images,
        package_id: selectedPackage?.id,
        payment_method: selectedPackage ? paymentMethod : null,
      };

      // If free ad, submit directly
      if (!selectedPackage) {
        await createAdMutation.mutateAsync(adData);
        handleSuccess();
        return;
      }

      // For paid ads, initiate payment
      // In a real app, this would redirect to a payment gateway
      const result = await createAdMutation.mutateAsync(adData);

      if (result.payment_url) {
        // Open payment URL in browser
        await Linking.openURL(result.payment_url);
      }

      handleSuccess();
    } catch (error: any) {
      Alert.alert(
        t('common.error'),
        error.message || t('postAd.submitError')
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSuccess = () => {
    resetForm();
    Alert.alert(
      t('postAd.success'),
      selectedPackage ? t('postAd.adSubmittedPaid') : t('postAd.adSubmittedFree'),
      [
        {
          text: t('common.ok'),
          onPress: () => router.replace('/(tabs)/my-ads'),
        },
      ]
    );
  };

  const paymentMethods = [
    {
      id: 'card' as PaymentMethod,
      name: t('payment.creditDebitCard'),
      icon: 'card-outline',
      description: t('payment.cardDescription'),
    },
    {
      id: 'bank' as PaymentMethod,
      name: t('payment.bankTransfer'),
      icon: 'business-outline',
      description: t('payment.bankDescription'),
    },
    {
      id: 'wallet' as PaymentMethod,
      name: t('payment.eWallet'),
      icon: 'wallet-outline',
      description: t('payment.walletDescription'),
    },
  ];

  // If free ad, show confirmation screen
  if (!selectedPackage) {
    return (
      <View style={styles.container}>
        <Stack.Screen
          options={{
            headerShown: true,
            headerTitle: t('postAd.confirm'),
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
            {[1, 2, 3, 4].map((step, index) => (
              <React.Fragment key={step}>
                <View style={[styles.step, styles.stepCompleted]}>
                  <Ionicons name="checkmark" size={16} color={colors.white} />
                </View>
                {index < 3 && <View style={[styles.stepLine, styles.stepLineCompleted]} />}
              </React.Fragment>
            ))}
          </View>

          {/* Ad Summary */}
          <Card style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>{t('postAd.adSummary')}</Text>

            {images.length > 0 && (
              <Image
                source={{ uri: images[0] }}
                style={styles.summaryImage}
                contentFit="cover"
              />
            )}

            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>{t('postAd.title')}</Text>
              <Text style={styles.summaryValue}>{adDetails.title}</Text>
            </View>

            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>{t('postAd.category')}</Text>
              <Text style={styles.summaryValue}>
                {selectedCategory?.name} › {selectedSubcategory?.name}
              </Text>
            </View>

            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>{t('postAd.price')}</Text>
              <Text style={styles.summaryValue}>{formatPrice(adDetails.price || 0)}</Text>
            </View>

            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>{t('postAd.images')}</Text>
              <Text style={styles.summaryValue}>{images.length} {t('postAd.imagesAdded')}</Text>
            </View>

            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>{t('postAd.package')}</Text>
              <Text style={[styles.summaryValue, { color: colors.success[600] }]}>
                {t('postAd.freeAd')}
              </Text>
            </View>
          </Card>

          <Card style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Ionicons name="information-circle" size={20} color={colors.info[500]} />
              <Text style={styles.infoText}>{t('postAd.freeAdInfo')}</Text>
            </View>
          </Card>
        </ScrollView>

        <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
          <Button
            title={t('postAd.submitAd')}
            onPress={handleSubmit}
            loading={isProcessing}
            fullWidth
          />
        </SafeAreaView>
      </View>
    );
  }

  // Paid ad payment screen
  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: t('postAd.payment'),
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
          {[1, 2, 3].map((step, index) => (
            <React.Fragment key={step}>
              <View style={[styles.step, styles.stepCompleted]}>
                <Ionicons name="checkmark" size={16} color={colors.white} />
              </View>
              <View style={[styles.stepLine, styles.stepLineCompleted]} />
            </React.Fragment>
          ))}
          <View style={[styles.step, styles.stepActive]}>
            <Text style={styles.stepNumber}>4</Text>
          </View>
        </View>

        {/* Order Summary */}
        <Card style={styles.orderCard}>
          <Text style={styles.cardTitle}>{t('payment.orderSummary')}</Text>

          <View style={styles.orderItem}>
            <Text style={styles.orderLabel}>{t('postAd.adTitle')}</Text>
            <Text style={styles.orderValue} numberOfLines={1}>{adDetails.title}</Text>
          </View>

          <View style={styles.orderItem}>
            <Text style={styles.orderLabel}>{t('postAd.package')}</Text>
            <Text style={styles.orderValue}>{selectedPackage.name}</Text>
          </View>

          <View style={styles.orderItem}>
            <Text style={styles.orderLabel}>{t('postAd.duration')}</Text>
            <Text style={styles.orderValue}>{selectedPackage.duration} {t('postAd.days')}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.orderItem}>
            <Text style={styles.totalLabel}>{t('payment.total')}</Text>
            <Text style={styles.totalValue}>{formatPrice(selectedPackage.price)}</Text>
          </View>
        </Card>

        {/* Payment Methods */}
        <Text style={styles.sectionTitle}>{t('payment.selectMethod')}</Text>

        {paymentMethods.map((method) => (
          <TouchableOpacity
            key={method.id}
            style={[
              styles.paymentMethod,
              paymentMethod === method.id && styles.paymentMethodSelected,
            ]}
            onPress={() => setPaymentMethod(method.id)}
          >
            <View style={styles.paymentMethodIcon}>
              <Ionicons
                name={method.icon as any}
                size={24}
                color={paymentMethod === method.id ? colors.primary[500] : colors.gray[400]}
              />
            </View>
            <View style={styles.paymentMethodInfo}>
              <Text style={styles.paymentMethodName}>{method.name}</Text>
              <Text style={styles.paymentMethodDescription}>{method.description}</Text>
            </View>
            <View
              style={[
                styles.radioButton,
                paymentMethod === method.id && styles.radioButtonSelected,
              ]}
            >
              {paymentMethod === method.id && <View style={styles.radioButtonInner} />}
            </View>
          </TouchableOpacity>
        ))}

        {/* Secure Payment Info */}
        <Card style={styles.secureCard}>
          <View style={styles.secureRow}>
            <Ionicons name="shield-checkmark" size={20} color={colors.success[500]} />
            <Text style={styles.secureText}>{t('payment.securePayment')}</Text>
          </View>
        </Card>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
        <View style={styles.bottomContent}>
          <View style={styles.totalRow}>
            <Text style={styles.bottomTotalLabel}>{t('payment.total')}</Text>
            <Text style={styles.bottomTotalValue}>{formatPrice(selectedPackage.price)}</Text>
          </View>
          <Button
            title={t('payment.payNow')}
            onPress={handleSubmit}
            loading={isProcessing}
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
  summaryCard: {
    marginBottom: spacing[4],
  },
  summaryTitle: {
    ...typography.h6,
    color: colors.text.primary,
    marginBottom: spacing[4],
  },
  summaryImage: {
    width: '100%',
    height: 150,
    borderRadius: borderRadius.md,
    marginBottom: spacing[4],
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing[2],
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  summaryLabel: {
    ...typography.body,
    color: colors.text.secondary,
  },
  summaryValue: {
    ...typography.label,
    color: colors.text.primary,
    maxWidth: '60%',
    textAlign: 'right',
  },
  infoCard: {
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
  orderCard: {
    marginBottom: spacing[4],
  },
  cardTitle: {
    ...typography.h6,
    color: colors.text.primary,
    marginBottom: spacing[3],
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing[2],
  },
  orderLabel: {
    ...typography.body,
    color: colors.text.secondary,
  },
  orderValue: {
    ...typography.body,
    color: colors.text.primary,
    maxWidth: '60%',
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginVertical: spacing[2],
  },
  totalLabel: {
    ...typography.label,
    color: colors.text.primary,
  },
  totalValue: {
    ...typography.h5,
    color: colors.primary[600],
  },
  sectionTitle: {
    ...typography.h6,
    color: colors.text.primary,
    marginBottom: spacing[3],
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing[4],
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.lg,
    marginBottom: spacing[3],
    borderWidth: 2,
    borderColor: colors.border.light,
    ...shadows.sm,
  },
  paymentMethodSelected: {
    borderColor: colors.primary[500],
  },
  paymentMethodIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.gray[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  paymentMethodInfo: {
    flex: 1,
  },
  paymentMethodName: {
    ...typography.label,
    color: colors.text.primary,
    marginBottom: spacing[1],
  },
  paymentMethodDescription: {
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
  secureCard: {
    marginTop: spacing[2],
    backgroundColor: colors.success[50],
    borderWidth: 1,
    borderColor: colors.success[200],
  },
  secureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  secureText: {
    ...typography.bodySmall,
    color: colors.success[700],
  },
  bottomBar: {
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    backgroundColor: colors.background.primary,
  },
  bottomContent: {
    padding: spacing[4],
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  bottomTotalLabel: {
    ...typography.body,
    color: colors.text.secondary,
  },
  bottomTotalValue: {
    ...typography.h4,
    color: colors.primary[600],
  },
});
