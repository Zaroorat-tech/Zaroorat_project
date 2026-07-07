import { Colors } from './colors';
import { spacing } from './spacing';
import { radius } from './radius';
import { typography } from './typography';
import { shadow } from './shadow';
import { animation } from './animation';
import { opacity } from './opacity';
import { zIndex } from './zIndex';

export const theme = {
  colors: Colors,
  spacing,
  radius,
  typography,
  shadow,
  animation,
  opacity,
  zIndex,
} as const;

export * from './colors';
export * from './spacing';
export * from './radius';
export * from './typography';
export * from './shadow';
export * from './animation';
export * from './opacity';
export * from './zIndex';
