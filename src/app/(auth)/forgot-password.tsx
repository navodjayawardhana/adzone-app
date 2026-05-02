import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '@/components/ui';
import { FormInput } from '@/components/forms';
import { useAuthStore } from '@/stores';
import { forgotPasswordSchema, ForgotPasswordFormData } from '@/schemas';
import { colors, typography, spacing } from '@/theme';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { sendPasswordResetCode, isLoading, error, clearError } = useAuthStore();

  const { control, handleSubmit, getValues } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      phone: '',
    },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    clearError();
    const success = await sendPasswordResetCode(data.phone);
    if (success) {
      router.push({
        pathname: '/(auth)/verify-otp',
        params: { phone: data.phone, type: 'reset' },
      });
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
              <Ionicons name="lock-open-outline" size={48} color={colors.primary[500]} />
            </View>
            <Text style={styles.title}>{t('auth.forgotPassword')}</Text>
            <Text style={styles.subtitle}>
              Enter your phone number and we'll send you a code to reset your password.
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <FormInput
              control={control}
              name="phone"
              label={t('auth.phone')}
              placeholder="07X XXX XXXX"
              keyboardType="phone-pad"
              autoComplete="tel"
              required
              leftIcon={
                <Ionicons name="call-outline" size={20} color={colors.gray[400]} />
              }
            />

            {error && <Text style={styles.errorText}>{error}</Text>}

            <Button
              title={t('auth.sendCode')}
              onPress={handleSubmit(onSubmit)}
              loading={isLoading}
              fullWidth
              style={styles.submitButton}
            />
          </View>

          {/* Back to Login */}
          <TouchableOpacity
            style={styles.backToLogin}
            onPress={() => router.push('/(auth)/login')}
          >
            <Ionicons name="arrow-back" size={16} color={colors.primary[500]} />
            <Text style={styles.backToLoginText}>Back to Login</Text>
          </TouchableOpacity>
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
    paddingHorizontal: spacing[4],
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
  backToLogin: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    marginTop: spacing[4],
  },
  backToLoginText: {
    ...typography.body,
    color: colors.primary[500],
    fontWeight: '600',
  },
});
