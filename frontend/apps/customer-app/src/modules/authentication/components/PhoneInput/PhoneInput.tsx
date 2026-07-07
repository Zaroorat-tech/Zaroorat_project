import React, { forwardRef } from 'react';
import { View, TextInput, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';
import { Text } from '../../../../shared/ui';
import { theme } from '../../../../core/theme';
import { useAuthStore } from '../../store/auth.store';

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  onCountryPress: () => void;
  error?: string;
}

/**
 * Premium phone-number field: fixed country-code selector, divider and a
 * numeric-only 10-digit entry. Border animates on focus (Reanimated, UI thread).
 * Forwards its ref so the screen can auto-focus on mount.
 */
export const PhoneInput = forwardRef<TextInput, PhoneInputProps>(function PhoneInput(
  { value, onChange, onBlur, onCountryPress, error },
  ref,
) {
  const { selectedCountry } = useAuthStore();
  const focus = useSharedValue(0);

  const handleChange = (text: string) => {
    // Numeric only, hard-capped at 10 digits.
    const digits = text.replace(/\D/g, '').slice(0, 10);
    onChange(digits);
  };

  const animatedBorder = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      focus.value,
      [0, 1],
      [error ? theme.colors.error : theme.colors.border.strong, theme.colors.brand.primary],
    ),
    borderWidth: withTiming(focus.value ? 2 : 1.5, { duration: 150 }),
  }));

  return (
    <View className="w-full">
      <Animated.View
        className={`h-[60px] flex-row items-center rounded-2xl ${error ? 'bg-danger-light' : 'bg-surface'}`}
        style={animatedBorder}
      >
        <Pressable
          className="h-full flex-row items-center gap-2 px-4"
          onPress={onCountryPress}
          accessibilityRole="button"
          accessibilityLabel={`Country code ${selectedCountry.dialCode}`}
        >
          <Text variant="bodyLarge" weight="bold">{selectedCountry.dialCode}</Text>
          <Text variant="caption" color="secondary" className="mt-0.5">▼</Text>
        </Pressable>

        <View className="w-px h-[55%] bg-line" />

        <TextInput
          ref={ref}
          className="flex-1 h-full px-4 text-xl font-semibold tracking-[1px] text-ink"
          placeholder="Enter mobile number"
          placeholderTextColor={theme.colors.text.tertiary}
          keyboardType="number-pad"
          inputMode="numeric"
          textContentType="telephoneNumber"
          autoComplete="tel"
          value={value}
          onChangeText={handleChange}
          onFocus={() => {
            focus.value = withTiming(1, { duration: 150 });
          }}
          onBlur={() => {
            focus.value = withTiming(0, { duration: 150 });
            onBlur();
          }}
          maxLength={10}
          returnKeyType="done"
          selectionColor={theme.colors.brand.primary}
        />
      </Animated.View>
    </View>
  );
});
