import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '@/components/ui';
import { FormInput } from '@/components/forms';
import { useAuthStore } from '@/stores';
import { resetPasswordSchema, ResetPasswordFormData } from '@/schemas';
import { colors, typography, spacing } from '@/theme';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { phone, reset_token } = useLocalSearchParams<{
    phone: string;
    reset_token: string;
  }>();

  const { resetPassword, isLoading, error, clearError } = useAuthStore();

  const { control, handleSubmit } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      password_confirmation: '',
    },
  });

  const onSubmit = async (data: ResetPasswordFormData) => {
    clearError();
    const success = await resetPassword(
      phone || '',
      reset_token || '',
      data.password,
      data.password_confirmation
    );
    if (success) {
      router.replace('/(auth)/login');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          {/* Back Button */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <Ionicons name="key-outline" size={48} color={colors.primary[500]} />
            </View>
            <Text style={styles.title}>{t('auth.resetPassword')}</Text>
            <Text style={styles.subtitle}>
              Create a new password for your account.
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <FormInput
              control={control}
              name="password"
              label={t('auth.newPassword')}
              placeholder="Create a new password"
              secureTextEntry
              autoComplete="new-password"
              required
              leftIcon={
                <Ionicons name="lock-closed-outline" size={20} color={colors.gray[400]} />
              }
            />

            <FormInput
              control={control}
              name="password_confirmation"
              label={t('auth.confirmPassword')}
              placeholder="Confirm your new password"
              secureTextEntry
              autoComplete="new-password"
              required
              leftIcon={
                <Ionicons name="lock-closed-outline" size={20} color={colors.gray[400]} />
              }
            />

            {error && <Text style={styles.errorText}>{error}</Text>}

            <Button
              title={t('auth.resetPassword')}
              onPress={handleSubmit(onSubmit)}
              loading={isLoading}
              fullWidth
              style={styles.submitButton}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: spacing[4],
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  header: {
    marginTop: spacing[6],
    marginBottom: spacing[8],
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[4],
  },
  title: {
    ...typography.h3,
    color: colors.text.primary,
    marginBottom: spacing[2],
  },
  subtitle: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  form: {
    marginBottom: spacing[6],
  },
  errorText: {
    ...typography.bodySmall,
    color: colors.error[500],
    marginBottom: spacing[4],
    textAlign: 'center',
  },
  submitButton: {
    marginTop: spacing[2],
  },
});
