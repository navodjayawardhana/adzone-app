export * from './colors';
export * from './typography';
export * from './spacing';

import { colors } from './colors';
import { typography, fontSizes, fontWeights, fontFamilies, lineHeights } from './typography';
import { spacing, borderRadius, shadows } from './spacing';

export const theme = {
  colors,
  typography,
  fontSizes,
  fontWeights,
  fontFamilies,
  lineHeights,
  spacing,
  borderRadius,
  shadows,
} as const;

export type Theme = typeof theme;
