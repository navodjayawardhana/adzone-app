import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';

import { Button, Card } from '@/components/ui';
import { useAuthStore } from '@/stores';
import { changeLanguage, getCurrentLanguage, supportedLanguages, SupportedLanguage } from '@/i18n';
import { colors, typography, spacing, borderRadius } from '@/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { user, isAuthenticated, logout } = useAuthStore();

  const currentLanguage = getCurrentLanguage();

  const handleLogout = () => {
    Alert.alert(
      t('auth.logout'),
      t('auth.logoutConfirmation'),
      [
        { text: t('auth.noStay'), style: 'cancel' },
        {
          text: t('auth.yesLogout'),
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(tabs)');
          },
        },
      ]
    );
  };

  const handleLanguageChange = () => {
    const languages = Object.entries(supportedLanguages);
    Alert.alert(
      t('profile.language'),
      'Select your preferred language',
      languages.map(([code, { nativeName }]) => ({
        text: nativeName,
        onPress: () => changeLanguage(code as SupportedLanguage),
      }))
    );
  };

  const menuItems = [
    {
      icon: 'person-outline' as const,
      label: t('profile.editProfile'),
      onPress: () => router.push('/(protected)/edit-profile'),
      requiresAuth: true,
    },
    {
      icon: 'pricetags-outline' as const,
      label: t('tabs.myAds'),
      onPress: () => router.push('/(tabs)/my-ads'),
      requiresAuth: true,
    },
    {
      icon: 'card-outline' as const,
      label: t('profile.membership'),
      onPress: () => router.push('/(protected)/membership'),
      requiresAuth: true,
    },
    {
      icon: 'language-outline' as const,
      label: `${t('profile.language')}: ${supportedLanguages[currentLanguage].nativeName}`,
      onPress: handleLanguageChange,
    },
    {
      icon: 'notifications-outline' as const,
      label: t('profile.notifications'),
      onPress: () => router.push('/(protected)/settings'),
      requiresAuth: true,
    },
    {
      icon: 'lock-closed-outline' as const,
      label: t('profile.changePassword'),
      onPress: () => router.push('/(protected)/change-password'),
      requiresAuth: true,
    },
  ];

  const renderMenuItem = (item: typeof menuItems[0], index: number) => {
    if (item.requiresAuth && !isAuthenticated) return null;

    return (
      <TouchableOpacity
        key={index}
        style={styles.menuItem}
        onPress={item.onPress}
      >
        <View style={styles.menuItemLeft}>
          <Ionicons name={item.icon} size={22} color={colors.text.secondary} />
          <Text style={styles.menuItemLabel}>{item.label}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('profile.title')}</Text>
        </View>

        {/* Profile Card */}
        {isAuthenticated && user ? (
          <Card style={styles.profileCard}>
            <View style={styles.profileInfo}>
              {user.profile_image ? (
                <Image
                  source={{ uri: user.profile_image }}
                  style={styles.avatar}
                  contentFit="cover"
                />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Ionicons name="person" size={32} color={colors.gray[400]} />
                </View>
              )}
              <View style={styles.profileText}>
                <Text style={styles.userName}>{user.name}</Text>
                <Text style={styles.userEmail}>{user.email}</Text>
                <Text style={styles.userPhone}>{user.phone}</Text>
              </View>
            </View>
          </Card>
        ) : (
          <Card style={styles.guestCard}>
            <Ionicons name="person-outline" size={48} color={colors.gray[300]} />
            <Text style={styles.guestTitle}>Welcome to AdZone</Text>
            <Text style={styles.guestSubtitle}>
              Sign in to post ads and manage your account
            </Text>
            <View style={styles.guestButtons}>
              <Button
                title={t('auth.signIn')}
                onPress={() => router.push('/(auth)/login')}
                style={styles.guestButton}
              />
              <Button
                title={t('auth.signUp')}
                variant="outline"
                onPress={() => router.push('/(auth)/register')}
                style={styles.guestButton}
              />
            </View>
          </Card>
        )}

        {/* Menu Items */}
        <View style={styles.menuContainer}>
          {menuItems.map(renderMenuItem)}
        </View>

        {/* Logout Button */}
        {isAuthenticated && (
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={22} color={colors.error[500]} />
            <Text style={styles.logoutText}>{t('auth.logout')}</Text>
          </TouchableOpacity>
        )}

        {/* App Version */}
        <Text style={styles.version}>Version 1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing[10],
  },
  header: {
    padding: spacing[4],
    backgroundColor: colors.background.primary,
  },
  title: {
    ...typography.h4,
    color: colors.text.primary,
  },
  profileCard: {
    margin: spacing[4],
    marginTop: spacing[2],
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  avatarPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {
    flex: 1,
  },
  userName: {
    ...typography.h6,
    color: colors.text.primary,
    marginBottom: spacing[1],
  },
  userEmail: {
    ...typography.bodySmall,
    color: colors.text.secondary,
  },
  userPhone: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
  },
  guestCard: {
    margin: spacing[4],
    marginTop: spacing[2],
    alignItems: 'center',
    padding: spacing[6],
  },
  guestTitle: {
    ...typography.h5,
    color: colors.text.primary,
    marginTop: spacing[3],
    marginBottom: spacing[1],
  },
  guestSubtitle: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing[4],
  },
  guestButtons: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  guestButton: {
    minWidth: 100,
  },
  menuContainer: {
    backgroundColor: colors.background.primary,
    marginHorizontal: spacing[4],
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  menuItemLabel: {
    ...typography.body,
    color: colors.text.primary,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    marginHorizontal: spacing[4],
    marginTop: spacing[4],
    padding: spacing[4],
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.error[200],
  },
  logoutText: {
    ...typography.label,
    color: colors.error[500],
  },
  version: {
    ...typography.caption,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: spacing[6],
  },
});
