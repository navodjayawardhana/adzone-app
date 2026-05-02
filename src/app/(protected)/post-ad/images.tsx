import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';

import { Button, Card, LoadingSpinner } from '@/components/ui';
import { usePostAdStore } from '@/stores';
import { colors, typography, spacing, borderRadius, shadows } from '@/theme';

const MAX_IMAGES = 8;

interface ImageItem {
  uri: string;
  isMain: boolean;
}

export default function PostAdImagesScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { images, setImages, goToNextStep, goToPreviousStep } = usePostAdStore();
  const [selectedImages, setSelectedImages] = useState<ImageItem[]>(
    images.map((uri, index) => ({ uri, isMain: index === 0 }))
  );
  const [isProcessing, setIsProcessing] = useState(false);

  const pickImages = async () => {
    const remaining = MAX_IMAGES - selectedImages.length;
    if (remaining <= 0) {
      Alert.alert(t('postAd.maxImagesReached'), t('postAd.maxImagesMessage', { count: MAX_IMAGES }));
      return;
    }

    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert(t('common.error'), t('postAd.galleryPermissionRequired'));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: remaining,
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      const newImages: ImageItem[] = result.assets.map((asset) => ({
        uri: asset.uri,
        isMain: false,
      }));

      setSelectedImages((prev) => {
        const updated = [...prev, ...newImages];
        if (!updated.some((img) => img.isMain) && updated.length > 0) {
          updated[0].isMain = true;
        }
        return updated;
      });
    }
  };

  const takePhoto = async () => {
    if (selectedImages.length >= MAX_IMAGES) {
      Alert.alert(t('postAd.maxImagesReached'), t('postAd.maxImagesMessage', { count: MAX_IMAGES }));
      return;
    }

    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert(t('common.error'), t('postAd.cameraPermissionRequired'));
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      const newImage: ImageItem = {
        uri: result.assets[0].uri,
        isMain: selectedImages.length === 0,
      };
      setSelectedImages((prev) => [...prev, newImage]);
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages((prev) => {
      const updated = prev.filter((_, i) => i !== index);
      // If main image was removed, set first remaining as main
      if (prev[index].isMain && updated.length > 0) {
        updated[0].isMain = true;
      }
      return updated;
    });
  };

  const setMainImage = (index: number) => {
    setSelectedImages((prev) =>
      prev.map((img, i) => ({ ...img, isMain: i === index }))
    );
  };

  const handleBack = () => {
    goToPreviousStep();
    router.back();
  };

  const handleNext = () => {
    if (selectedImages.length === 0) {
      Alert.alert(t('common.error'), t('postAd.atLeastOneImage'));
      return;
    }

    // Reorder so main image is first
    const mainImageIndex = selectedImages.findIndex((img) => img.isMain);
    const reorderedImages = [...selectedImages];
    if (mainImageIndex > 0) {
      const [mainImage] = reorderedImages.splice(mainImageIndex, 1);
      reorderedImages.unshift(mainImage);
    }

    setImages(reorderedImages.map((img) => img.uri));
    goToNextStep();
    router.push('/(protected)/post-ad/package');
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: t('postAd.addImages'),
          headerLeft: () => (
            <TouchableOpacity onPress={handleBack} style={styles.headerButton}>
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
        {/* Step Indicator */}
        <View style={styles.stepIndicator}>
          <View style={[styles.step, styles.stepCompleted]}>
            <Ionicons name="checkmark" size={16} color={colors.white} />
          </View>
          <View style={[styles.stepLine, styles.stepLineCompleted]} />
          <View style={[styles.step, styles.stepActive]}>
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

        {/* Instructions */}
        <Card style={styles.instructionsCard}>
          <View style={styles.instructionRow}>
            <Ionicons name="information-circle" size={20} color={colors.info[500]} />
            <Text style={styles.instructionText}>
              {t('postAd.imageInstructions', { max: MAX_IMAGES })}
            </Text>
          </View>
        </Card>

        {/* Image Grid */}
        <View style={styles.imageGrid}>
          {selectedImages.map((image, index) => (
            <View key={index} style={styles.imageWrapper}>
              <Image source={{ uri: image.uri }} style={styles.image} contentFit="cover" />

              {/* Main Badge */}
              {image.isMain && (
                <View style={styles.mainBadge}>
                  <Text style={styles.mainBadgeText}>{t('postAd.mainImage')}</Text>
                </View>
              )}

              {/* Action Buttons */}
              <View style={styles.imageActions}>
                {!image.isMain && (
                  <TouchableOpacity
                    style={styles.imageActionButton}
                    onPress={() => setMainImage(index)}
                  >
                    <Ionicons name="star-outline" size={16} color={colors.white} />
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={[styles.imageActionButton, styles.removeButton]}
                  onPress={() => removeImage(index)}
                >
                  <Ionicons name="close" size={16} color={colors.white} />
                </TouchableOpacity>
              </View>
            </View>
          ))}

          {/* Add Image Button */}
          {selectedImages.length < MAX_IMAGES && (
            <TouchableOpacity style={styles.addImageButton} onPress={pickImages}>
              {isProcessing ? (
                <LoadingSpinner size="small" />
              ) : (
                <>
                  <Ionicons name="add" size={32} color={colors.gray[400]} />
                  <Text style={styles.addImageText}>{t('postAd.addPhoto')}</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Photo Options */}
        <View style={styles.photoOptions}>
          <TouchableOpacity style={styles.photoOption} onPress={pickImages}>
            <View style={styles.photoOptionIcon}>
              <Ionicons name="images-outline" size={24} color={colors.primary[500]} />
            </View>
            <Text style={styles.photoOptionText}>{t('postAd.fromGallery')}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.photoOption} onPress={takePhoto}>
            <View style={styles.photoOptionIcon}>
              <Ionicons name="camera-outline" size={24} color={colors.primary[500]} />
            </View>
            <Text style={styles.photoOptionText}>{t('postAd.takePhoto')}</Text>
          </TouchableOpacity>
        </View>

        {/* Image Count */}
        <Text style={styles.imageCount}>
          {selectedImages.length} / {MAX_IMAGES} {t('postAd.imagesAdded')}
        </Text>
      </ScrollView>

      {/* Bottom Button */}
      <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
        <Button
          title={t('common.next')}
          onPress={handleNext}
          disabled={selectedImages.length === 0 || isProcessing}
          fullWidth
        />
      </SafeAreaView>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    paddingBottom: spacing[6],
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
  stepCompleted: {
    backgroundColor: colors.success[500],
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
  stepLineCompleted: {
    backgroundColor: colors.success[500],
  },
  instructionsCard: {
    marginBottom: spacing[4],
    backgroundColor: colors.info[50],
    borderWidth: 1,
    borderColor: colors.info[200],
  },
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[2],
  },
  instructionText: {
    ...typography.bodySmall,
    color: colors.info[700],
    flex: 1,
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
    marginBottom: spacing[4],
  },
  imageWrapper: {
    width: '30%',
    aspectRatio: 1,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    ...shadows.sm,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  mainBadge: {
    position: 'absolute',
    top: spacing[1],
    left: spacing[1],
    backgroundColor: colors.primary[500],
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: borderRadius.sm,
  },
  mainBadgeText: {
    ...typography.captionSmall,
    color: colors.white,
    fontWeight: '600',
  },
  imageActions: {
    position: 'absolute',
    bottom: spacing[1],
    right: spacing[1],
    flexDirection: 'row',
    gap: spacing[1],
  },
  imageActionButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButton: {
    backgroundColor: colors.error[500],
  },
  addImageButton: {
    width: '30%',
    aspectRatio: 1,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: colors.gray[200],
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gray[50],
  },
  addImageText: {
    ...typography.captionSmall,
    color: colors.gray[400],
    marginTop: spacing[1],
  },
  photoOptions: {
    flexDirection: 'row',
    gap: spacing[4],
    marginBottom: spacing[4],
  },
  photoOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[4],
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
  },
  photoOptionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoOptionText: {
    ...typography.label,
    color: colors.text.primary,
    flex: 1,
  },
  imageCount: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  bottomBar: {
    padding: spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    backgroundColor: colors.background.primary,
  },
});
