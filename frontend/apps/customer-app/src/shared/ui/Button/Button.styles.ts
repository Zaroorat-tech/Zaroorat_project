import { StyleSheet } from 'react-native';
import { theme } from '../../../core/theme';

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.s,
  },
  fullWidth: {
    width: '100%',
  },
  
  // Sizes
  small: {
    height: 36,
    paddingHorizontal: theme.spacing.m,
    borderRadius: theme.radius.m,
  },
  medium: {
    height: 48,
    paddingHorizontal: theme.spacing.l,
    borderRadius: theme.radius.l,
  },
  large: {
    height: 56,
    paddingHorizontal: theme.spacing.xl,
    borderRadius: theme.radius.xl,
  },

  // Variants (container)
  primary: {
    backgroundColor: theme.colors.brand.primary,
    ...theme.shadow.medium,
    shadowColor: theme.colors.brand.primary,
  },
  secondary: {
    backgroundColor: theme.colors.surface.light,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: theme.colors.border.strong,
  },
  ghost: {
    backgroundColor: 'transparent',
  },

  // Variants (text)
  text_primary: {
    color: theme.colors.white,
    fontWeight: '700',
  },
  text_secondary: {
    color: theme.colors.text.primary,
    fontWeight: '600',
  },
  text_outline: {
    color: theme.colors.text.primary,
    fontWeight: '600',
  },
  text_ghost: {
    color: theme.colors.brand.primary,
    fontWeight: '600',
  },

  // States
  disabled: {
    opacity: 0.5,
  },
});
