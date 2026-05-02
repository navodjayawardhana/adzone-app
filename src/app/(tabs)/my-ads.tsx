import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Button, LoadingSpinner } from '@/components/ui';
import { AdCard } from '@/components/ads';
import { EmptyState } from '@/components/common';
import { useAuthStore } from '@/stores';
import { colors, typography, spacing, borderRadius } from '@/theme';

type TabType = 'active' | 'pending' | 'expired';

// Mock data for demonstration
const mockAds = {
  active: [
    { id: 1, title: 'iPhone 14 Pro Max', price: 450000, main_image: 'https://picsum.photos/400/300', ad_type: 'free' as const, created_at: '2024-01-15', district: { name: 'Colombo' } },
    { id: 2, title: 'Toyota Prius 2018', price: 8500000, main_image: 'https://picsum.photos/400/301', ad_type: 'top' as const, created_at: '2024-01-14', district: { name: 'Gampaha' } },
  ],
  pending: [
    { id: 3, title: 'Apartment for Rent', price: 75000, main_image: 'https://picsum.photos/400/302', ad_type: 'free' as const, created_at: '2024-01-16', district: { name: 'Colombo' } },
  ],
  expired: [],
};

export default function MyAdsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { isAuthenticated } = useAuthStore();
  const [activeTab, setActiveTab] = useState<TabType>('active');
  const [refreshing, setRefreshing] = useState(false);

  // Redirect to login if not authenticated
  React.useEffect(() => {
    if (!isAuthenticated) {
      Alert.alert(
        'Login Required',
        'Please login to view your ads',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Login', onPress: () => router.push('/(auth)/login') },
        ]
      );
    }
  }, [isAuthenticated]);

  const handleRefresh = async () => {
    setRefreshing(true);
    // TODO: Fetch actual user ads
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const tabs: { key: TabType; label: string }[] = [
    { key: 'active', label: t('myAds.activeAds') },
    { key: 'pending', label: t('myAds.pendingAds') },
    { key: 'expired', label: t('myAds.expiredAds') },
  ];

  const currentAds = mockAds[activeTab];

  const renderEmptyMessage = () => {
    switch (activeTab) {
      case 'active':
        return t('myAds.noActiveAds');
      case 'pending':
        return t('myAds.noPendingAds');
      case 'expired':
        return t('myAds.noExpiredAds');
    }
  };

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.authRequired}>
          <Ionicons name="pricetags-outline" size={64} color={colors.gray[300]} />
          <Text style={styles.authTitle}>Login Required</Text>
          <Text style={styles.authSubtitle}>
            Please login to view your ads
          </Text>
          <Button
            title="Login"
            onPress={() => router.push('/(auth)/login')}
            style={styles.authButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('myAds.title')}</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tab,
              activeTab === tab.key && styles.tabActive,
            ]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab.key && styles.tabTextActive,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Ads List */}
      <FlatList
        data={currentAds}
        renderItem={({ item }) => (
          <View style={styles.adItem}>
            <AdCard ad={item as never} variant="list" />
          </View>
        )}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={[
          styles.listContent,
          currentAds.length === 0 && styles.emptyContent,
        ]}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        ListEmptyComponent={
          <EmptyState
            icon="pricetags-outline"
            title={renderEmptyMessage()}
            actionLabel={t('myAds.postFirstAd')}
            onAction={() => router.push('/(tabs)/post-ad')}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    padding: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  title: {
    ...typography.h4,
    color: colors.text.primary,
  },
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing[3],
    alignItems: 'center',
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: colors.primary[500],
  },
  tabText: {
    ...typography.label,
    color: colors.text.secondary,
  },
  tabTextActive: {
    color: colors.primary[500],
    fontWeight: '600',
  },
  listContent: {
    padding: spacing[4],
  },
  emptyContent: {
    flexGrow: 1,
  },
  adItem: {
    marginBottom: spacing[3],
  },
  authRequired: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing[6],
  },
  authTitle: {
    ...typography.h4,
    color: colors.text.primary,
    marginTop: spacing[4],
    marginBottom: spacing[2],
  },
  authSubtitle: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing[4],
  },
  authButton: {
    minWidth: 120,
  },
});
