import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { colors, typography, borderRadius, spacing } from '@/theme';

type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'super' | 'top' | 'urgent';

interface BadgeProps {
  text: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  text,
  variant = 'default',
  size = 'md',
  style,
  textStyle,
}) => {
  return (
    <View style={[styles.base, styles[variant], styles[`size_${size}`], style]}>
      <Text style={[styles.text, styles[`text_${variant}`], styles[`text_${size}`], textStyle]}>
        {text}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    borderRadius: borderRadius.full,
  },

  // Sizes
  size_sm: {
    paddingVertical: spacing[0.5],
    paddingHorizontal: spacing[2],
  },
  size_md: {
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[3],
  },

  // Variants
  default: {
    backgroundColor: colors.gray[200],
  },
  success: {
    backgroundColor: colors.success[100],
  },
  warning: {
    backgroundColor: colors.warning[100],
  },
  error: {
    backgroundColor: colors.error[100],
  },
  info: {
    backgroundColor: colors.primary[100],
  },
  super: {
    backgroundColor: colors.adTypes.super,
  },
  top: {
    backgroundColor: colors.adTypes.top,
  },
  urgent: {
    backgroundColor: colors.adTypes.urgent,
  },

  // Text
  text: {
    ...typography.labelSmall,
    fontWeight: '600',
  },
  text_sm: {
    ...typography.captionSmall,
  },
  text_md: {
    ...typography.labelSmall,
  },
  text_default: {
    color: colors.text.secondary,
  },
  text_success: {
    color: colors.success[700],
  },
  text_warning: {
    color: colors.warning[700],
  },
  text_error: {
    color: colors.error[700],
  },
  text_info: {
    color: colors.primary[700],
  },
  text_super: {
    color: colors.white,
  },
  text_top: {
    color: colors.white,
  },
  text_urgent: {
    color: colors.white,
  },
});

export default Badge;
