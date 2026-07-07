import { TextProps as RNTextProps } from 'react-native';
import { theme } from '../../../core/theme';

export type TextVariant = 'heading1' | 'heading2' | 'heading3' | 'bodyLarge' | 'body' | 'bodySmall' | 'caption';
export type TextColor = keyof typeof theme.colors.text | 'brand' | 'error';

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  color?: TextColor;
  align?: 'auto' | 'left' | 'right' | 'center' | 'justify';
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
  /** NativeWind utility classes layered on top of the variant. */
  className?: string;
  children: React.ReactNode;
}
