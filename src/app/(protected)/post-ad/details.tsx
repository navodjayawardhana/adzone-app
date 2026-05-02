import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button, Input, Card, LoadingSpinner } from '@/components/ui';
import { FormInput } from '@/components/forms';
import { usePostAdStore } from '@/stores';
import { useBrands, useDistricts } from '@/hooks';
import { postAdDetailsSchema, type PostAdDetailsForm } from '@/schemas/ad';
import { colors, typography, spacing, borderRadius } from '@/theme';

export default function PostAdDetailsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const {
    selectedCategory,
    selectedSubcategory,
    adDetails,
    setAdDetails,
    goToNextStep,
    goToPreviousStep,
  } = usePostAdStore();

  const { data: brands, isLoading: brandsLoading } = useBrands(selectedCategory?.id || 0);
  const { data: districts, isLoading: districtsLoading } = useDistricts();

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    watch,
  } = useForm<PostAdDetailsForm>({
    resolver: zodResolver(postAdDetailsSchema),
    defaultValues: {
      title: adDetails.title || '',
      description: adDetails.description || '',
      price: adDetails.price?.toString() || '',
      condition: adDetails.condition || 'used',
      district_id: adDetails.district_id || undefined,
      brand_id: adDetails.brand_id || undefined,
      year: adDetails.year?.toString() || '',
      negotiable: adDetails.negotiable || false,
    },
    mode: 'onChange',
  });

  const selectedCondition = watch('condition');
  const isNegotiable = watch('negotiable');

  const onSubmit = (data: PostAdDetailsForm) => {
    setAdDetails({
      ...data,
      price: parseFloat(data.price),
      year: data.year ? parseInt(data.year) : undefined,
    });
    goToNextStep();
    router.push('/(protected)/post-ad/images');
  };

  const handleBack = () => {
    goToPreviousStep();
    router.back();
  };

  const conditions = [
    { value: 'new', label: t('postAd.conditionNew') },
    { value: 'used', label: t('postAd.conditionUsed') },
    { value: 'reconditioned', label: t('postAd.conditionReconditioned') },
  ];

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: t('postAd.adDetails'),
          headerLeft: () => (
            <TouchableOpacity onPress={handleBack} style={styles.headerButton}>
              <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
            </TouchableOpacity>
          ),
        }}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Category Info */}
          <Card style={styles.categoryCard}>
            <View style={styles.categoryInfo}>
              <Ionicons name="folder-outline" size={20} color={colors.primary[500]} />
              <Text style={styles.categoryText}>
                {selectedCategory?.name} › {selectedSubcategory?.name}
              </Text>
            </View>
          </Card>

          {/* Step Indicator */}
          <View style={styles.stepIndicator}>
            <View style={[styles.step, styles.stepActive]}>
              <Text style={styles.stepNumber}>1</Text>
            </View>
            <View style={styles.stepLine} />
            <View style={styles.step}>
              <Text style={styles.stepNumber}>2</Text>
            </View>
            <View style={styles.stepLine} />
            <View style={styles.step}>
              <Text style={styles.stepNumber}>3</Text>
            </View>
            <View style={styles.stepLine} />
            <View style={styles.step}>
              <Text style={styles.stepNumber}>4</Text>
            </View>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Title */}
            <Controller
              control={control}
              name="title"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormInput
                  label={t('postAd.title')}
                  placeholder={t('postAd.titlePlaceholder')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.title?.message}
                  maxLength={100}
                />
              )}
            />

            {/* Description */}
            <Controller
              control={control}
              name="description"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormInput
                  label={t('postAd.description')}
                  placeholder={t('postAd.descriptionPlaceholder')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.description?.message}
                  multiline
                  numberOfLines={4}
                  maxLength={2000}
                />
              )}
            />

            {/* Price */}
            <Controller
              control={control}
              name="price"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormInput
                  label={t('postAd.price')}
                  placeholder="0.00"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.price?.message}
                  keyboardType="numeric"
                  leftIcon={<Text style={styles.currencyLabel}>Rs.</Text>}
                />
              )}
            />

            {/* Negotiable Toggle */}
            <Controller
              control={control}
              name="negotiable"
              render={({ field: { onChange, value } }) => (
                <TouchableOpacity
                  style={styles.toggleRow}
                  onPress={() => onChange(!value)}
                >
                  <Text style={styles.toggleLabel}>{t('postAd.negotiable')}</Text>
                  <View style={[styles.toggle, value && styles.toggleActive]}>
                    <View style={[styles.toggleThumb, value && styles.toggleThumbActive]} />
                  </View>
                </TouchableOpacity>
              )}
            />

            {/* Condition */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>{t('postAd.condition')}</Text>
              <Controller
                control={control}
                name="condition"
                render={({ field: { onChange, value } }) => (
                  <View style={styles.conditionOptions}>
                    {conditions.map((condition) => (
                      <TouchableOpacity
                        key={condition.value}
                        style={[
                          styles.conditionOption,
                          value === condition.value && styles.conditionOptionActive,
                        ]}
                        onPress={() => onChange(condition.value)}
                      >
                        <Text
                          style={[
                            styles.conditionText,
                            value === condition.value && styles.conditionTextActive,
                          ]}
                        >
                          {condition.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              />
            </View>

            {/* District Selection */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>{t('postAd.location')}</Text>
              <Controller
                control={control}
                name="district_id"
                render={({ field: { onChange, value } }) => (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.districtList}
                  >
                    {districtsLoading ? (
                      <LoadingSpinner size="small" />
                    ) : (
                      districts?.map((district) => (
                        <TouchableOpacity
                          key={district.id}
                          style={[
                            styles.districtOption,
                            value === district.id && styles.districtOptionActive,
                          ]}
                          onPress={() => onChange(district.id)}
                        >
                          <Text
                            style={[
                              styles.districtText,
                              value === district.id && styles.districtTextActive,
                            ]}
                          >
                            {district.name}
                          </Text>
                        </TouchableOpacity>
                      ))
                    )}
                  </ScrollView>
                )}
              />
              {errors.district_id && (
                <Text style={styles.errorText}>{errors.district_id.message}</Text>
              )}
            </View>

            {/* Brand (if applicable) */}
            {brands && brands.length > 0 && (
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>{t('postAd.brand')}</Text>
                <Controller
                  control={control}
                  name="brand_id"
                  render={({ field: { onChange, value } }) => (
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.brandList}
                    >
                      {brandsLoading ? (
                        <LoadingSpinner size="small" />
                      ) : (
                        brands.map((brand) => (
                          <TouchableOpacity
                            key={brand.id}
                            style={[
                              styles.brandOption,
                              value === brand.id && styles.brandOptionActive,
                            ]}
                            onPress={() => onChange(brand.id)}
                          >
                            <Text
                              style={[
                                styles.brandText,
                                value === brand.id && styles.brandTextActive,
                              ]}
                            >
                              {brand.name}
                            </Text>
                          </TouchableOpacity>
                        ))
                      )}
                    </ScrollView>
                  )}
                />
              </View>
            )}

            {/* Year */}
            <Controller
              control={control}
              name="year"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormInput
                  label={`${t('postAd.year')} (${t('common.optional')})`}
                  placeholder="2024"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.year?.message}
                  keyboardType="numeric"
                  maxLength={4}
                />
              )}
            />
          </View>
        </ScrollView>

        {/* Bottom Button */}
        <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
          <Button
            title={t('common.next')}
            onPress={handleSubmit(onSubmit)}
            disabled={!isValid}
            fullWidth
          />
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  headerButton: {
    padding: spacing[2],
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    paddingBottom: spacing[6],
  },
  categoryCard: {
    marginBottom: spacing[4],
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  categoryText: {
    ...typography.body,
    color: colors.text.primary,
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
  form: {
    gap: spacing[4],
  },
  fieldGroup: {
    gap: spacing[2],
  },
  fieldLabel: {
    ...typography.label,
    color: colors.text.primary,
  },
  currencyLabel: {
    ...typography.body,
    color: colors.text.secondary,
    marginRight: spacing[1],
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing[2],
  },
  toggleLabel: {
    ...typography.body,
    color: colors.text.primary,
  },
  toggle: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.gray[200],
    padding: 2,
  },
  toggleActive: {
    backgroundColor: colors.primary[500],
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.white,
  },
  toggleThumbActive: {
    transform: [{ translateX: 22 }],
  },
  conditionOptions: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  conditionOption: {
    flex: 1,
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[2],
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border.light,
    alignItems: 'center',
  },
  conditionOptionActive: {
    borderColor: colors.primary[500],
    backgroundColor: colors.primary[50],
  },
  conditionText: {
    ...typography.labelSmall,
    color: colors.text.secondary,
  },
  conditionTextActive: {
    color: colors.primary[600],
  },
  districtList: {
    gap: spacing[2],
    paddingVertical: spacing[1],
  },
  districtOption: {
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: borderRadius.full,
    backgroundColor: colors.gray[100],
  },
  districtOptionActive: {
    backgroundColor: colors.primary[500],
  },
  districtText: {
    ...typography.labelSmall,
    color: colors.text.secondary,
  },
  districtTextActive: {
    color: colors.white,
  },
  brandList: {
    gap: spacing[2],
    paddingVertical: spacing[1],
  },
  brandOption: {
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: borderRadius.full,
    backgroundColor: colors.gray[100],
  },
  brandOptionActive: {
    backgroundColor: colors.primary[500],
  },
  brandText: {
    ...typography.labelSmall,
    color: colors.text.secondary,
  },
  brandTextActive: {
    color: colors.white,
  },
  errorText: {
    ...typography.caption,
    color: colors.error[500],
    marginTop: spacing[1],
  },
  bottomBar: {
    padding: spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    backgroundColor: colors.background.primary,
  },
});
