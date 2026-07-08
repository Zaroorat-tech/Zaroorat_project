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

const BORDER_DEFAULT = '#E4E7EF';
const BORDER_ERROR = '#DC2626';

/** Group a raw digit string as `98765 43210` for readback while typing. */
const group = (digits: string) =>
  digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;

/**
 * The focal element of the phone screen. White field, crisp 2px navy focus
 * border, country chip + divider + large tabular digits. Stores raw digits;
 * displays them grouped. Forwards its ref so the screen can auto-focus on mount.
 */
export const PhoneInput = forwardRef<TextInput, PhoneInputProps>(function PhoneInput(
  { value, onChange, onBlur, onCountryPress, error },
  ref,
) {
  const { selectedCountry } = useAuthStore();
  const focus = useSharedValue(0);

  const handleChange = (text: string) => {
    onChange(text.replace(/\D/g, '').slice(0, 10));
  };

  const animatedBorder = useAnimatedStyle(() => {
    if (error) {
      return { borderColor: BORDER_ERROR, borderWidth: 2 };
    }
    return {
      borderColor: interpolateColor(focus.value, [0, 1], [BORDER_DEFAULT, theme.colors.brand.primary]),
      borderWidth: withTiming(focus.value ? 2 : 1.5, { duration: 150 }),
    };
  }, [error]);

  return (
    <View className="w-full">
      <Animated.View
        className="h-[60px] flex-row items-center rounded-[14px] bg-white"
        style={animatedBorder}
      >
        <Pressable
          className="h-full flex-row items-center gap-1.5 pl-5 pr-3.5"
          onPress={onCountryPress}
          accessibilityRole="button"
          accessibilityLabel={`Country code ${selectedCountry.dialCode}`}
        >
          <Text variant="bodyLarge" weight="semibold" className="text-ink">{selectedCountry.dialCode}</Text>
          <Text variant="caption" color="secondary" className="mt-0.5">▾</Text>
        </Pressable>

        <View className="w-px h-6 bg-line" />

        <TextInput
          ref={ref}
          testID="phone-input"
          className="flex-1 h-full px-4 text-[21px] font-semibold tracking-[0.5px] text-ink"
          placeholder="Mobile number"
          placeholderTextColor={theme.colors.text.tertiary}
          keyboardType="number-pad"
          inputMode="numeric"
          textContentType="telephoneNumber"
          autoComplete="tel"
          value={group(value)}
          onChangeText={handleChange}
          onFocus={() => {
            focus.value = withTiming(1, { duration: 150 });
          }}
          onBlur={() => {
            focus.value = withTiming(0, { duration: 150 });
            onBlur();
          }}
          maxLength={11}
          returnKeyType="done"
          selectionColor={theme.colors.brand.primary}
        />
      </Animated.View>
    </View>
  );
});
