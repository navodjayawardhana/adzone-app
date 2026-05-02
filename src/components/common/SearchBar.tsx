import React, { useState, useCallback } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors, typography, borderRadius, spacing, shadows } from '@/theme';

interface SearchBarProps {
  value?: string;
  onChangeText?: (text: string) => void;
  onSubmit?: (text: string) => void;
  onFocus?: () => void;
  placeholder?: string;
  style?: ViewStyle;
  autoFocus?: boolean;
  showFilterButton?: boolean;
  onFilterPress?: () => void;
  variant?: 'default' | 'filled';
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  onSubmit,
  onFocus,
  placeholder,
  style,
  autoFocus = false,
  showFilterButton = false,
  onFilterPress,
  variant = 'default',
}) => {
  const { t } = useTranslation();
  const [localValue, setLocalValue] = useState(value || '');

  const handleChangeText = useCallback(
    (text: string) => {
      setLocalValue(text);
      onChangeText?.(text);
    },
    [onChangeText]
  );

  const handleSubmit = useCallback(() => {
    onSubmit?.(localValue);
  }, [localValue, onSubmit]);

  const handleClear = useCallback(() => {
    setLocalValue('');
    onChangeText?.('');
  }, [onChangeText]);

  const containerStyle = variant === 'filled' ? styles.searchContainerFilled : styles.searchContainer;

  return (
    <View style={[styles.container, style]}>
      <View style={containerStyle}>
        <Ionicons
          name="search-outline"
          size={20}
          color={colors.gray[400]}
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.input}
          value={localValue}
          onChangeText={handleChangeText}
          onSubmitEditing={handleSubmit}
          onFocus={onFocus}
          placeholder={placeholder || t('home.searchPlaceholder')}
          placeholderTextColor={colors.gray[400]}
          returnKeyType="search"
          autoFocus={autoFocus}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {localValue.length > 0 && (
          <TouchableOpacity onPress={handleClear} style={styles.clearButton}>
            <Ionicons name="close-circle" size={18} color={colors.gray[400]} />
          </TouchableOpacity>
        )}
        {variant === 'filled' && (
          <TouchableOpacity style={styles.searchButtonInline} onPress={handleSubmit}>
            <Ionicons name="search" size={18} color={colors.white} />
          </TouchableOpacity>
        )}
      </View>
      {showFilterButton && (
        <TouchableOpacity style={styles.filterButton} onPress={onFilterPress}>
          <Ionicons name="options-outline" size={22} color={colors.primary[500]} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing[4],
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.sm,
  },
  searchContainerFilled: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    paddingLeft: spacing[4],
    overflow: 'hidden',
    ...shadows.lg,
  },
  searchIcon: {
    marginRight: spacing[2],
  },
  input: {
    flex: 1,
    paddingVertical: spacing[3],
    ...typography.body,
    color: colors.text.primary,
  },
  clearButton: {
    padding: spacing[1],
  },
  searchButtonInline: {
    backgroundColor: colors.primary[900],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    marginLeft: spacing[2],
  },
  filterButton: {
    width: 48,
    height: 48,
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.sm,
  },
});

export default SearchBar;
