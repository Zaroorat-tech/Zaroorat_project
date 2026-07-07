import React from 'react';
import { Text as RNText } from 'react-native';
import { TextProps } from './Text.types';
import { styles } from './Text.styles';

export function Text({
  variant = 'body',
  color = 'primary',
  align = 'auto',
  weight,
  style,
  className,
  children,
  ...props
}: TextProps) {
  const textStyles = [
    styles[variant],
    color === 'brand' ? styles.colorBrand : styles[`color${String(color).charAt(0).toUpperCase() + String(color).slice(1)}` as keyof typeof styles],
    weight && styles[`weight${String(weight).charAt(0).toUpperCase() + String(weight).slice(1)}` as keyof typeof styles],
    { textAlign: align },
    style,
  ];

  // `className` is forwarded to the underlying host Text so NativeWind utilities
  // (spacing, tracking, etc.) can be layered on top of the design-system variant.
  return (
    <RNText style={textStyles} className={className} {...props}>
      {children}
    </RNText>
  );
}
