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
import { useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '@/components/ui';
import { FormInput } from '@/components/forms';
import { useAuthStore } from '@/stores';
import { registerSchema, RegisterFormData } from '@/schemas';
import { colors, typography, spacing } from '@/theme';

export default function RegisterScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { register, isLoading, error, clearError } = useAuthStore();

  const {
    control,
    handleSubmit,
    getValues,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      password_confirmation: '',
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    clearError();
    const result = await register(data);
    if (result.success && result.requiresOtp) {
      router.push({
        pathname: '/(auth)/verify-otp',
        params: { phone: data.phone, type: 'register' },
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Back Button */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>{t('auth.signUp')}</Text>
            <Text style={styles.subtitle}>
              Create an account to start posting ads.
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <FormInput
              control={control}
              name="name"
              label={t('auth.name')}
              placeholder="Enter your full name"
              autoCapitalize="words"
              autoComplete="name"
              required
              leftIcon={
                <Ionicons name="person-outline" size={20} color={colors.gray[400]} />
              }
            />

            <FormInput
              control={control}
              name="email"
              label={t('auth.email')}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              required
              leftIcon={
                <Ionicons name="mail-outline" size={20} color={colors.gray[400]} />
              }
            />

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

            <FormInput
              control={control}
              name="password"
              label={t('auth.password')}
              placeholder="Create a password"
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
              placeholder="Confirm your password"
              secureTextEntry
              autoComplete="new-password"
              required
              leftIcon={
                <Ionicons name="lock-closed-outline" size={20} color={colors.gray[400]} />
              }
            />

            {error && <Text style={styles.errorText}>{error}</Text>}

            <Button
              title={t('auth.signUp')}
              onPress={handleSubmit(onSubmit)}
              loading={isLoading}
              fullWidth
              style={styles.submitButton}
            />
          </View>

          {/* Login Link */}
          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>{t('auth.alreadyHaveAccount')} </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
              <Text style={styles.loginLink}>{t('auth.signIn')}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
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
  scrollContent: {
    flexGrow: 1,
    padding: spacing[4],
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  header: {
    marginTop: spacing[2],
    marginBottom: spacing[6],
  },
  title: {
    ...typography.h2,
    color: colors.text.primary,
    marginBottom: spacing[2],
  },
  subtitle: {
    ...typography.body,
    color: colors.text.secondary,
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
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    ...typography.body,
    color: colors.text.secondary,
  },
  loginLink: {
    ...typography.body,
    color: colors.primary[500],
    fontWeight: '600',
  },
});
