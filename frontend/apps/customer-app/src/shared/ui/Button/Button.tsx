import React from 'react';
import { ActivityIndicator, Pressable } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { ButtonProps } from './Button.types';
import { styles } from './Button.styles';
import { theme } from '../../../core/theme';
import { Text } from '../Text';

export function Button({
  onPress,
  title,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  style,
  textStyle,
  fullWidth = true,
}: ButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!disabled && !loading) scale.value = withSpring(0.96, { damping: 20 });
  };

  const handlePressOut = () => {
    if (!disabled && !loading) scale.value = withSpring(1, { damping: 20 });
  };

  const containerStyles = [
    styles.container,
    styles[size],
    styles[variant],
    fullWidth && styles.fullWidth,
    (disabled || loading) && styles.disabled,
    style,
  ];

  const labelStyles = [
    styles[`text_${variant}` as keyof typeof styles],
    textStyle,
  ];

  const content = loading ? (
    <ActivityIndicator color={variant === 'primary' ? theme.colors.white : theme.colors.brand.primary} />
  ) : (
    <>
      {icon && iconPosition === 'left' && icon}
      <Text style={labelStyles}>{title}</Text>
      {icon && iconPosition === 'right' && icon}
    </>
  );

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        style={containerStyles}
        accessibilityRole="button"
        accessibilityLabel={title}
      >
        {content}
      </Pressable>
    </Animated.View>
  );
}
