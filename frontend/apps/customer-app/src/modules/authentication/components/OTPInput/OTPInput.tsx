import React, { useEffect, useRef, useState } from 'react';
import { View, TextInput, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Text } from '../../../../shared/ui';

interface OTPInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  length?: number;
  /** Focus the field shortly after mount (once the entrance animation settles). */
  autoFocus?: boolean;
}

/**
 * Premium OTP field: a single hidden input (so SMS autofill + paste work) drawn
 * as `length` boxes. The next-to-fill box shows an animated blinking caret; the
 * active/filled/error states are styled with NativeWind.
 *
 * Note: uses an internal ref (never a forwarded one) — reading a ref during
 * render breaks under the React Compiler.
 */
export function OTPInput({ value, onChange, error, length = 6, autoFocus }: OTPInputProps) {
  const inputRef = useRef<TextInput>(null);
  const [focused, setFocused] = useState(false);

  const caret = useSharedValue(1);
  useEffect(() => {
    caret.value = withRepeat(withTiming(0, { duration: 550 }), -1, true);
  }, [caret]);
  const caretStyle = useAnimatedStyle(() => ({ opacity: caret.value }));

  useEffect(() => {
    if (!autoFocus) return;
    const t = setTimeout(() => inputRef.current?.focus(), 450);
    return () => clearTimeout(t);
  }, [autoFocus]);

  const handleChange = (text: string) => {
    onChange(text.replace(/\D/g, '').slice(0, length));
  };

  return (
    <View className="relative w-full">
      <Pressable className="flex-row justify-between" onPress={() => inputRef.current?.focus()}>
        {Array.from({ length }).map((_, i) => {
          const digit = value[i];
          const isActive = focused && i === value.length && !error;
          const boxState = error
            ? 'border-danger bg-danger-light'
            : digit
              ? 'border-brand bg-brand/5'
              : isActive
                ? 'border-brand border-2 bg-white'
                : 'border-line bg-surface';
          return (
            <View
              key={i}
              className={`h-[58px] flex-1 mx-1 rounded-2xl border items-center justify-center ${boxState}`}
            >
              {digit ? (
                <Text variant="heading3" className="text-ink">{digit}</Text>
              ) : isActive ? (
                <Animated.View style={caretStyle} className="w-0.5 h-6 rounded-full bg-brand" />
              ) : null}
            </View>
          );
        })}
      </Pressable>

      <TextInput
        ref={inputRef}
        testID="otp-hidden-input"
        value={value}
        onChangeText={handleChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        inputMode="numeric"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={length}
        className="absolute left-0 top-0 h-full w-full opacity-0"
        caretHidden
      />
    </View>
  );
}
