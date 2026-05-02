import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '@/components/ui';
import { useAuthStore } from '@/stores';
import { colors, typography, spacing, borderRadius } from '@/theme';

const OTP_LENGTH = 6;

export default function VerifyOtpScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { phone, type } = useLocalSearchParams<{ phone: string; type: string }>();

  const { verifyOtp, isLoading, error, clearError } = useAuthStore();

  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [countdown, setCountdown] = useState(60);
  const inputRefs = useRef<TextInput[]>([]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleOtpChange = (value: string, index: number) => {
    const newOtp = [...otp];

    if (value.length > 1) {
      // Handle paste
      const pastedValue = value.slice(0, OTP_LENGTH);
      for (let i = 0; i < pastedValue.length; i++) {
        newOtp[i] = pastedValue[i];
      }
      setOtp(newOtp);
      if (pastedValue.length === OTP_LENGTH) {
        inputRefs.current[OTP_LENGTH - 1]?.blur();
      }
    } else {
      newOtp[index] = value;
      setOtp(newOtp);

      // Auto focus next input
      if (value && index < OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyPress = (e: { nativeEvent: { key: string } }, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async () => {
    clearError();
    const otpString = otp.join('');
    if (otpString.length !== OTP_LENGTH) return;

    const success = await verifyOtp(phone || '', otpString);
    if (success) {
      router.replace('/(tabs)');
    }
  };

  const handleResendOtp = () => {
    setCountdown(60);
    // TODO: Call API to resend OTP
  };

  const isComplete = otp.every((digit) => digit !== '');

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
            <Text style={styles.title}>{t('auth.verifyOtp')}</Text>
            <Text style={styles.subtitle}>
              {t('auth.otpSent')}
            </Text>
            <Text style={styles.phone}>{phone}</Text>
          </View>

          {/* OTP Input */}
          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => {
                  if (ref) inputRefs.current[index] = ref;
                }}
                style={[
                  styles.otpInput,
                  digit && styles.otpInputFilled,
                ]}
                value={digit}
                onChangeText={(value) => handleOtpChange(value, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                keyboardType="number-pad"
                maxLength={index === 0 ? OTP_LENGTH : 1}
                selectTextOnFocus
              />
            ))}
          </View>

          {error && <Text style={styles.errorText}>{error}</Text>}

          {/* Resend */}
          <View style={styles.resendContainer}>
            {countdown > 0 ? (
              <Text style={styles.countdownText}>
                Resend code in {countdown}s
              </Text>
            ) : (
              <TouchableOpacity onPress={handleResendOtp}>
                <Text style={styles.resendText}>{t('auth.resendOtp')}</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Submit Button */}
          <Button
            title="Verify"
            onPress={handleSubmit}
            loading={isLoading}
            disabled={!isComplete}
            fullWidth
            style={styles.submitButton}
          />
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
  title: {
    ...typography.h2,
    color: colors.text.primary,
    marginBottom: spacing[2],
  },
  subtitle: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  phone: {
    ...typography.labelLarge,
    color: colors.text.primary,
    marginTop: spacing[1],
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing[3],
    marginBottom: spacing[6],
  },
  otpInput: {
    width: 48,
    height: 56,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: borderRadius.md,
    textAlign: 'center',
    ...typography.h4,
    color: colors.text.primary,
  },
  otpInputFilled: {
    borderColor: colors.primary[500],
    backgroundColor: colors.primary[50],
  },
  errorText: {
    ...typography.bodySmall,
    color: colors.error[500],
    marginBottom: spacing[4],
    textAlign: 'center',
  },
  resendContainer: {
    alignItems: 'center',
    marginBottom: spacing[6],
  },
  countdownText: {
    ...typography.body,
    color: colors.text.tertiary,
  },
  resendText: {
    ...typography.body,
    color: colors.primary[500],
    fontWeight: '600',
  },
  submitButton: {
    marginTop: 'auto',
  },
});
