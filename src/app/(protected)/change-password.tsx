import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Button, Card } from '@/components/ui';
import { FormInput } from '@/components/forms';
import { useChangePassword } from '@/hooks';
import { colors, typography, spacing, borderRadius } from '@/theme';

const changePasswordSchema = z.object({
  current_password: z.string().min(6, 'Password must be at least 6 characters'),
  new_password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirm_password: z.string(),
}).refine((data) => data.new_password === data.confirm_password, {
  message: "Passwords don't match",
  path: ['confirm_password'],
});

type ChangePasswordForm = z.infer<typeof changePasswordSchema>;

export default function ChangePasswordScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const changePasswordMutation = useChangePassword();

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    reset,
  } = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      current_password: '',
      new_password: '',
      confirm_password: '',
    },
    mode: 'onChange',
  });

  const newPassword = watch('new_password');

  const onSubmit = async (data: ChangePasswordForm) => {
    try {
      await changePasswordMutation.mutateAsync({
        current_password: data.current_password,
        new_password: data.new_password,
        new_password_confirmation: data.confirm_password,
      });

      Alert.alert(
        t('common.success'),
        t('profile.passwordChangeSuccess'),
        [
          {
            text: t('common.ok'),
            onPress: () => {
              reset();
              router.back();
            },
          },
        ]
      );
    } catch (error: any) {
      Alert.alert(t('common.error'), error.message || t('profile.passwordChangeError'));
    }
  };

  const getPasswordStrength = (password: string) => {
    if (!password) return { level: 0, label: '', color: colors.gray[300] };

    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    if (strength <= 2) return { level: 1, label: t('password.weak'), color: colors.error[500] };
    if (strength <= 3) return { level: 2, label: t('password.medium'), color: colors.warning[500] };
    if (strength <= 4) return { level: 3, label: t('password.strong'), color: colors.success[500] };
    return { level: 4, label: t('password.veryStrong'), color: colors.success[600] };
  };

  const passwordStrength = getPasswordStrength(newPassword);

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: t('profile.changePassword'),
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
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
          {/* Info Card */}
          <Card style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Ionicons name="shield-checkmark" size={20} color={colors.info[500]} />
              <Text style={styles.infoText}>{t('profile.passwordInfo')}</Text>
            </View>
          </Card>

          {/* Form */}
          <Card style={styles.formCard}>
            {/* Current Password */}
            <Controller
              control={control}
              name="current_password"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormInput
                  label={t('profile.currentPassword')}
                  placeholder={t('profile.currentPasswordPlaceholder')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.current_password?.message}
                  secureTextEntry={!showCurrentPassword}
                  leftIcon={<Ionicons name="lock-closed-outline" size={20} color={colors.gray[400]} />}
                  rightIcon={
                    <TouchableOpacity onPress={() => setShowCurrentPassword(!showCurrentPassword)}>
                      <Ionicons
                        name={showCurrentPassword ? 'eye-off-outline' : 'eye-outline'}
                        size={20}
                        color={colors.gray[400]}
                      />
                    </TouchableOpacity>
                  }
                />
              )}
            />

            {/* New Password */}
            <Controller
              control={control}
              name="new_password"
              render={({ field: { onChange, onBlur, value } }) => (
                <View>
                  <FormInput
                    label={t('profile.newPassword')}
                    placeholder={t('profile.newPasswordPlaceholder')}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.new_password?.message}
                    secureTextEntry={!showNewPassword}
                    leftIcon={<Ionicons name="lock-closed-outline" size={20} color={colors.gray[400]} />}
                    rightIcon={
                      <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
                        <Ionicons
                          name={showNewPassword ? 'eye-off-outline' : 'eye-outline'}
                          size={20}
                          color={colors.gray[400]}
                        />
                      </TouchableOpacity>
                    }
                  />

                  {/* Password Strength Indicator */}
                  {newPassword && (
                    <View style={styles.strengthContainer}>
                      <View style={styles.strengthBars}>
                        {[1, 2, 3, 4].map((level) => (
                          <View
                            key={level}
                            style={[
                              styles.strengthBar,
                              {
                                backgroundColor:
                                  level <= passwordStrength.level
                                    ? passwordStrength.color
                                    : colors.gray[200],
                              },
                            ]}
                          />
                        ))}
                      </View>
                      <Text style={[styles.strengthLabel, { color: passwordStrength.color }]}>
                        {passwordStrength.label}
                      </Text>
                    </View>
                  )}
                </View>
              )}
            />

            {/* Confirm Password */}
            <Controller
              control={control}
              name="confirm_password"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormInput
                  label={t('profile.confirmPassword')}
                  placeholder={t('profile.confirmPasswordPlaceholder')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.confirm_password?.message}
                  secureTextEntry={!showConfirmPassword}
                  leftIcon={<Ionicons name="lock-closed-outline" size={20} color={colors.gray[400]} />}
                  rightIcon={
                    <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                      <Ionicons
                        name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                        size={20}
                        color={colors.gray[400]}
                      />
                    </TouchableOpacity>
                  }
                />
              )}
            />
          </Card>

          {/* Password Requirements */}
          <Card style={styles.requirementsCard}>
            <Text style={styles.requirementsTitle}>{t('password.requirements')}</Text>
            <View style={styles.requirementsList}>
              <PasswordRequirement
                met={newPassword?.length >= 8}
                text={t('password.minLength')}
              />
              <PasswordRequirement
                met={/[A-Z]/.test(newPassword || '')}
                text={t('password.uppercase')}
              />
              <PasswordRequirement
                met={/[a-z]/.test(newPassword || '')}
                text={t('password.lowercase')}
              />
              <PasswordRequirement
                met={/[0-9]/.test(newPassword || '')}
                text={t('password.number')}
              />
            </View>
          </Card>
        </ScrollView>

        {/* Bottom Button */}
        <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
          <Button
            title={t('profile.changePassword')}
            onPress={handleSubmit(onSubmit)}
            loading={changePasswordMutation.isPending}
            disabled={!isValid}
            fullWidth
          />
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}

const PasswordRequirement = ({ met, text }: { met: boolean; text: string }) => (
  <View style={styles.requirementItem}>
    <Ionicons
      name={met ? 'checkmark-circle' : 'ellipse-outline'}
      size={16}
      color={met ? colors.success[500] : colors.gray[400]}
    />
    <Text style={[styles.requirementText, met && styles.requirementTextMet]}>
      {text}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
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
  infoCard: {
    marginBottom: spacing[4],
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
  formCard: {
    marginBottom: spacing[4],
    gap: spacing[4],
  },
  strengthContainer: {
    marginTop: spacing[2],
  },
  strengthBars: {
    flexDirection: 'row',
    gap: spacing[1],
    marginBottom: spacing[1],
  },
  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  strengthLabel: {
    ...typography.caption,
    textAlign: 'right',
  },
  requirementsCard: {
    marginBottom: spacing[4],
  },
  requirementsTitle: {
    ...typography.label,
    color: colors.text.primary,
    marginBottom: spacing[3],
  },
  requirementsList: {
    gap: spacing[2],
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  requirementText: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
  },
  requirementTextMet: {
    color: colors.success[600],
  },
  bottomBar: {
    padding: spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    backgroundColor: colors.background.primary,
  },
});
