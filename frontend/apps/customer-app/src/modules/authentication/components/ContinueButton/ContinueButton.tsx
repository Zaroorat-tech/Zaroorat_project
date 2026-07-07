import React from 'react';
import { Pressable, ActivityIndicator } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { theme } from '../../../../core/theme';

interface ContinueButtonProps {
  onPress: () => void;
  /** Enabled once the number is complete (exactly 10 digits). */
  active?: boolean;
  loading?: boolean;
  label?: string;
}

const DISABLED_BG = '#EEF0F6';
const DISABLED_TEXT = '#9AA3B5';

/**
 * Bottom CTA. Smoothly transitions from a disabled grey pill to Zaroorat blue
 * once `active` is true, with a spring press-scale. The colour is animated with
 * `withTiming` keyed on the `active` prop (explicit dep array) so it stays
 * reliable under the React Compiler. Runs entirely on the UI thread.
 */
export function ContinueButton({ onPress, active = false, loading, label = 'Continue' }: ContinueButtonProps) {
  const pressed = useSharedValue(0);

  const containerStyle = useAnimatedStyle(
    () => ({
      backgroundColor: withTiming(active ? theme.colors.brand.primary : DISABLED_BG, { duration: 220 }),
      transform: [{ scale: withSpring(pressed.value ? 0.97 : 1, { damping: 15, stiffness: 220 }) }],
    }),
    [active],
  );

  const textStyle = useAnimatedStyle(
    () => ({
      color: withTiming(active ? theme.colors.white : DISABLED_TEXT, { duration: 220 }),
    }),
    [active],
  );

  const disabled = !active || loading;

  return (
    <Animated.View
      className="w-full rounded-2xl"
      style={active ? { ...theme.shadow.medium, shadowColor: theme.colors.brand.primary } : undefined}
    >
      <Pressable
        onPress={onPress}
        disabled={disabled}
        onPressIn={() => { pressed.value = 1; }}
        onPressOut={() => { pressed.value = 0; }}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        className="w-full rounded-2xl overflow-hidden"
      >
        <Animated.View
          className="w-full h-[58px] rounded-2xl items-center justify-center"
          style={containerStyle}
        >
          {loading ? (
            <ActivityIndicator color={theme.colors.white} />
          ) : (
            <Animated.Text className="text-lg font-bold tracking-[0.3px]" style={textStyle}>
              {label}
            </Animated.Text>
          )}
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}
