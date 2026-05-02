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
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Button, Card, LoadingSpinner } from '@/components/ui';
import { FormInput } from '@/components/forms';
import { useAuthStore } from '@/stores';
import { useUpdateProfile } from '@/hooks';
import { colors, typography, spacing, borderRadius, shadows } from '@/theme';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(9, 'Invalid phone number'),
  address: z.string().optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

export default function EditProfileScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { user, updateUser } = useAuthStore();
  const [profileImage, setProfileImage] = useState<string | null>(user?.profile_image || null);
  const [isUploading, setIsUploading] = useState(false);

  const updateProfileMutation = useUpdateProfile();

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isDirty },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: user?.address || '',
    },
    mode: 'onChange',
  });

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert(t('common.error'), t('profile.galleryPermissionRequired'));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const onSubmit = async (data: ProfileForm) => {
    try {
      setIsUploading(true);
      const result = await updateProfileMutation.mutateAsync({
        ...data,
        profile_image: profileImage !== user?.profile_image ? profileImage : undefined,
      });

      updateUser(result);
      Alert.alert(t('common.success'), t('profile.updateSuccess'));
      router.back();
    } catch (error: any) {
      Alert.alert(t('common.error'), error.message || t('profile.updateError'));
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: t('profile.editProfile'),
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
          {/* Profile Image */}
          <View style={styles.imageSection}>
            <TouchableOpacity style={styles.imageWrapper} onPress={pickImage}>
              {profileImage ? (
                <Image
                  source={{ uri: profileImage }}
                  style={styles.profileImage}
                  contentFit="cover"
                />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Ionicons name="person" size={48} color={colors.gray[400]} />
                </View>
              )}
              <View style={styles.editBadge}>
                <Ionicons name="camera" size={16} color={colors.white} />
              </View>
            </TouchableOpacity>
            <Text style={styles.changePhotoText}>{t('profile.changePhoto')}</Text>
          </View>

          {/* Form */}
          <Card style={styles.formCard}>
            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormInput
                  label={t('profile.name')}
                  placeholder={t('profile.namePlaceholder')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.name?.message}
                  leftIcon={<Ionicons name="person-outline" size={20} color={colors.gray[400]} />}
                />
              )}
            />

            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormInput
                  label={t('profile.email')}
                  placeholder={t('profile.emailPlaceholder')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.email?.message}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  leftIcon={<Ionicons name="mail-outline" size={20} color={colors.gray[400]} />}
                />
              )}
            />

            <Controller
              control={control}
              name="phone"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormInput
                  label={t('profile.phone')}
                  placeholder={t('profile.phonePlaceholder')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.phone?.message}
                  keyboardType="phone-pad"
                  leftIcon={<Ionicons name="call-outline" size={20} color={colors.gray[400]} />}
                />
              )}
            />

            <Controller
              control={control}
              name="address"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormInput
                  label={`${t('profile.address')} (${t('common.optional')})`}
                  placeholder={t('profile.addressPlaceholder')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.address?.message}
                  multiline
                  numberOfLines={3}
                  leftIcon={<Ionicons name="location-outline" size={20} color={colors.gray[400]} />}
                />
              )}
            />
          </Card>

          {/* Account Info */}
          <Card style={styles.infoCard}>
            <Text style={styles.infoTitle}>{t('profile.accountInfo')}</Text>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>{t('profile.memberSince')}</Text>
              <Text style={styles.infoValue}>
                {user?.created_at ? new Date(user.created_at).toLocaleDateString() : '-'}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>{t('profile.accountStatus')}</Text>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>{t('profile.active')}</Text>
              </View>
            </View>
          </Card>
        </ScrollView>

        {/* Bottom Button */}
        <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
          <Button
            title={t('common.save')}
            onPress={handleSubmit(onSubmit)}
            loading={isUploading || updateProfileMutation.isPending}
            disabled={!isValid || (!isDirty && profileImage === user?.profile_image)}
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
  imageSection: {
    alignItems: 'center',
    marginBottom: spacing[6],
  },
  imageWrapper: {
    position: 'relative',
    marginBottom: spacing[2],
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  imagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.background.secondary,
  },
  changePhotoText: {
    ...typography.label,
    color: colors.primary[500],
  },
  formCard: {
    marginBottom: spacing[4],
    gap: spacing[4],
  },
  infoCard: {
    marginBottom: spacing[4],
  },
  infoTitle: {
    ...typography.h6,
    color: colors.text.primary,
    marginBottom: spacing[3],
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing[2],
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  infoLabel: {
    ...typography.body,
    color: colors.text.secondary,
  },
  infoValue: {
    ...typography.body,
    color: colors.text.primary,
  },
  statusBadge: {
    backgroundColor: colors.success[100],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: borderRadius.full,
  },
  statusText: {
    ...typography.captionSmall,
    color: colors.success[700],
    fontWeight: '600',
  },
  bottomBar: {
    padding: spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    backgroundColor: colors.background.primary,
  },
});
