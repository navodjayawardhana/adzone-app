import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Linking,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Card } from '@/components/ui';
import { useAuthStore } from '@/stores';
import { colors, typography, spacing, borderRadius } from '@/theme';

interface SettingItemProps {
  icon: string;
  label: string;
  value?: string;
  hasToggle?: boolean;
  toggleValue?: boolean;
  onToggle?: (value: boolean) => void;
  onPress?: () => void;
  danger?: boolean;
}

const SettingItem: React.FC<SettingItemProps> = ({
  icon,
  label,
  value,
  hasToggle,
  toggleValue,
  onToggle,
  onPress,
  danger,
}) => (
  <TouchableOpacity
    style={styles.settingItem}
    onPress={onPress}
    disabled={hasToggle}
  >
    <View style={styles.settingLeft}>
      <View style={[styles.settingIcon, danger && styles.settingIconDanger]}>
        <Ionicons
          name={icon as any}
          size={20}
          color={danger ? colors.error[500] : colors.primary[500]}
        />
      </View>
      <Text style={[styles.settingLabel, danger && styles.settingLabelDanger]}>
        {label}
      </Text>
    </View>
    {hasToggle ? (
      <Switch
        value={toggleValue}
        onValueChange={onToggle}
        trackColor={{ false: colors.gray[200], true: colors.primary[400] }}
        thumbColor={toggleValue ? colors.primary[500] : colors.gray[400]}
      />
    ) : value ? (
      <Text style={styles.settingValue}>{value}</Text>
    ) : (
      <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
    )}
  </TouchableOpacity>
);

export default function SettingsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { logout } = useAuthStore();

  const [notifications, setNotifications] = useState({
    pushNotifications: true,
    emailNotifications: true,
    smsNotifications: false,
    adUpdates: true,
    promotions: false,
  });

  const handleToggle = (key: keyof typeof notifications) => (value: boolean) => {
    setNotifications((prev) => ({ ...prev, [key]: value }));
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      t('settings.deleteAccount'),
      t('settings.deleteAccountConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('settings.deleteAccount'),
          style: 'destructive',
          onPress: () => {
            // Handle account deletion
            Alert.alert(t('common.info'), t('settings.deleteAccountInfo'));
          },
        },
      ]
    );
  };

  const handleContactSupport = () => {
    Linking.openURL('mailto:support@adzone.space');
  };

  const handlePrivacyPolicy = () => {
    Linking.openURL('https://adzone.space/privacy-policy');
  };

  const handleTermsOfService = () => {
    Linking.openURL('https://adzone.space/terms');
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: t('settings.title'),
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
        {/* Notifications Section */}
        <Text style={styles.sectionTitle}>{t('settings.notifications')}</Text>
        <Card style={styles.sectionCard}>
          <SettingItem
            icon="notifications-outline"
            label={t('settings.pushNotifications')}
            hasToggle
            toggleValue={notifications.pushNotifications}
            onToggle={handleToggle('pushNotifications')}
          />
          <SettingItem
            icon="mail-outline"
            label={t('settings.emailNotifications')}
            hasToggle
            toggleValue={notifications.emailNotifications}
            onToggle={handleToggle('emailNotifications')}
          />
          <SettingItem
            icon="chatbubble-outline"
            label={t('settings.smsNotifications')}
            hasToggle
            toggleValue={notifications.smsNotifications}
            onToggle={handleToggle('smsNotifications')}
          />
          <SettingItem
            icon="pricetag-outline"
            label={t('settings.adUpdates')}
            hasToggle
            toggleValue={notifications.adUpdates}
            onToggle={handleToggle('adUpdates')}
          />
          <SettingItem
            icon="megaphone-outline"
            label={t('settings.promotions')}
            hasToggle
            toggleValue={notifications.promotions}
            onToggle={handleToggle('promotions')}
          />
        </Card>

        {/* Account Section */}
        <Text style={styles.sectionTitle}>{t('settings.account')}</Text>
        <Card style={styles.sectionCard}>
          <SettingItem
            icon="lock-closed-outline"
            label={t('profile.changePassword')}
            onPress={() => router.push('/(protected)/change-password')}
          />
          <SettingItem
            icon="card-outline"
            label={t('profile.membership')}
            onPress={() => router.push('/(protected)/membership')}
          />
        </Card>

        {/* Support Section */}
        <Text style={styles.sectionTitle}>{t('settings.support')}</Text>
        <Card style={styles.sectionCard}>
          <SettingItem
            icon="help-circle-outline"
            label={t('settings.helpCenter')}
            onPress={handleContactSupport}
          />
          <SettingItem
            icon="chatbubbles-outline"
            label={t('settings.contactSupport')}
            onPress={handleContactSupport}
          />
          <SettingItem
            icon="star-outline"
            label={t('settings.rateApp')}
            onPress={() => {
              // Open app store rating
            }}
          />
        </Card>

        {/* Legal Section */}
        <Text style={styles.sectionTitle}>{t('settings.legal')}</Text>
        <Card style={styles.sectionCard}>
          <SettingItem
            icon="document-text-outline"
            label={t('settings.privacyPolicy')}
            onPress={handlePrivacyPolicy}
          />
          <SettingItem
            icon="reader-outline"
            label={t('settings.termsOfService')}
            onPress={handleTermsOfService}
          />
        </Card>

        {/* Danger Zone */}
        <Text style={styles.sectionTitle}>{t('settings.dangerZone')}</Text>
        <Card style={[styles.sectionCard, styles.dangerCard]}>
          <SettingItem
            icon="trash-outline"
            label={t('settings.deleteAccount')}
            onPress={handleDeleteAccount}
            danger
          />
        </Card>

        {/* App Version */}
        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>AdZone v1.0.0</Text>
          <Text style={styles.copyrightText}>
            {new Date().getFullYear()} AdZone. All rights reserved.
          </Text>
        </View>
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
  sectionTitle: {
    ...typography.label,
    color: colors.text.secondary,
    marginBottom: spacing[2],
    marginTop: spacing[4],
    paddingHorizontal: spacing[2],
  },
  sectionCard: {
    padding: 0,
    overflow: 'hidden',
  },
  dangerCard: {
    borderWidth: 1,
    borderColor: colors.error[200],
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingIconDanger: {
    backgroundColor: colors.error[50],
  },
  settingLabel: {
    ...typography.body,
    color: colors.text.primary,
  },
  settingLabelDanger: {
    color: colors.error[500],
  },
  settingValue: {
    ...typography.body,
    color: colors.text.tertiary,
  },
  versionContainer: {
    alignItems: 'center',
    marginTop: spacing[8],
    gap: spacing[1],
  },
  versionText: {
    ...typography.body,
    color: colors.text.tertiary,
  },
  copyrightText: {
    ...typography.caption,
    color: colors.text.tertiary,
  },
});
