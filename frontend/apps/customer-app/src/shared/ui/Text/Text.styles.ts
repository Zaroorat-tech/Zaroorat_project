import { StyleSheet } from 'react-native';
import { theme } from '../../../core/theme';

export const styles = StyleSheet.create({
  // Variants
  heading1: {
    fontSize: theme.typography.size.xxxl,
    lineHeight: theme.typography.lineHeight.xxxl,
    fontWeight: '800',
  },
  heading2: {
    fontSize: theme.typography.size.xxl,
    lineHeight: theme.typography.lineHeight.xxl,
    fontWeight: '700',
  },
  heading3: {
    fontSize: theme.typography.size.xl,
    lineHeight: theme.typography.lineHeight.xl,
    fontWeight: '700',
  },
  bodyLarge: {
    fontSize: theme.typography.size.l,
    lineHeight: theme.typography.lineHeight.l,
  },
  body: {
    fontSize: theme.typography.size.m,
    lineHeight: theme.typography.lineHeight.m,
  },
  bodySmall: {
    fontSize: theme.typography.size.s,
    lineHeight: theme.typography.lineHeight.s,
  },
  caption: {
    fontSize: theme.typography.size.xs,
    lineHeight: theme.typography.lineHeight.xs,
  },

  // Colors
  colorPrimary: { color: theme.colors.text.primary },
  colorSecondary: { color: theme.colors.text.secondary },
  colorTertiary: { color: theme.colors.text.tertiary },
  colorInverse: { color: theme.colors.text.inverse },
  colorBrand: { color: theme.colors.brand.primary },
  colorError: { color: theme.colors.error },

  // Weights
  weightRegular: { fontWeight: '400' },
  weightMedium: { fontWeight: '500' },
  weightSemibold: { fontWeight: '600' },
  weightBold: { fontWeight: '700' },
});
