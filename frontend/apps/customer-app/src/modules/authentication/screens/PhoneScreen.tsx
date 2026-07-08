import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Image, TextInput, TouchableOpacity, Keyboard } from 'react-native';
import { useWatch } from 'react-hook-form';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, useAnimatedStyle } from 'react-native-reanimated';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import { Text } from '../../../shared/ui';
import { Form, FormField } from '../../../shared/ui/Form';
import { theme } from '../../../core/theme';
import { PhoneInput, Terms, ContinueButton, CountryPicker } from '../components';
import { usePhoneForm } from '../hooks/usePhoneForm';

const WORDMARK = require('../../../../assets/intro/zaroorat-wordmark-navy.png');
const AUTO_ADVANCE_MS = 400;

export function PhoneScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [countryPickerVisible, setCountryPickerVisible] = useState(false);
  const { methods, onSubmit, isSubmitting, apiError } = usePhoneForm();
  const inputRef = useRef<TextInput>(null);

  const phoneNumber = useWatch({ control: methods.control, name: 'phoneNumber' }) as
    string | undefined;
  const isReady = (phoneNumber?.length ?? 0) === 10;

  // Native-synced keyboard height (UI thread). We translate ONLY the Continue
  // button so it rides just above the keyboard — the rest of the screen is fixed
  // and never resizes/pans (KeyboardProvider handles the window mode).
  const { height: kbHeight } = useReanimatedKeyboardAnimation();
  const buttonStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -Math.max(Math.abs(kbHeight.value) - insets.bottom, 0) }],
  }));

  const submitRef = useRef(onSubmit);
  useEffect(() => {
    submitRef.current = onSubmit;
  }, [onSubmit]);
  const proceededRef = useRef(false);

  // Keyboard is up on arrival — saves a tap.
  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 350);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!isReady) proceededRef.current = false;
  }, [isReady]);

  // Auto-advance once a full number is entered; the button stays the manual anchor.
  useEffect(() => {
    if (!isReady || isSubmitting || proceededRef.current) return;
    const t = setTimeout(() => {
      if (proceededRef.current) return;
      proceededRef.current = true;
      Keyboard.dismiss();
      submitRef.current();
    }, AUTO_ADVANCE_MS);
    return () => clearTimeout(t);
  }, [isReady, isSubmitting]);

  const handleContinue = useCallback(() => {
    if (isSubmitting) return;
    proceededRef.current = true;
    Keyboard.dismiss();
    submitRef.current();
  }, [isSubmitting]);

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />

      <View
        className="flex-1 px-6"
        style={{
          paddingTop: insets.top + theme.spacing.s,
          paddingBottom: insets.bottom + theme.spacing.s,
        }}
      >
        {/* Back */}
        <TouchableOpacity
          onPress={() => router.back()}
          hitSlop={8}
          className="w-11 h-11 -ml-2 items-center justify-center"
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Text variant="heading3" color="primary">
            ←
          </Text>
        </TouchableOpacity>

        <Animated.View entering={FadeInDown.duration(400)}>
          <Image
            source={WORDMARK}
            className="mt-6"
            style={{ width: 116, height: 24 }}
            resizeMode="contain"
            accessibilityLabel="Zaroorat"
          />
          <Text variant="heading2" className="mt-7">
            Enter your mobile number
          </Text>
          <Text variant="body" color="secondary" className="mt-2">
            We&rsquo;ll text a 6-digit code to verify it&rsquo;s you.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(60)} className="mt-7">
          <Form methods={methods}>
            <FormField name="phoneNumber" hideError>
              {({ value, onChange, onBlur, error }) => (
                <>
                  <PhoneInput
                    ref={inputRef}
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    onCountryPress={() => setCountryPickerVisible(true)}
                    error={error || apiError || undefined}
                  />
                  {error || apiError ? (
                    <Text
                      variant="bodySmall"
                      weight="medium"
                      color="error"
                      className="mt-2"
                      accessibilityRole="alert"
                    >
                      {error || apiError}
                    </Text>
                  ) : null}
                </>
              )}
            </FormField>
          </Form>
        </Animated.View>

        {/* Spring — keeps the input in the thumb zone, pins the footer down. */}
        <View className="flex-1" />

        {/* Terms stays fixed at the bottom; it's covered by the keyboard when open. */}
        <Terms />

        {/* Only the CTA rides up to sit just above the keyboard (native-synced). */}
        <Animated.View style={buttonStyle}>
          <ContinueButton
            onPress={handleContinue}
            loading={isSubmitting}
            active={isReady}
            label="Continue"
          />
        </Animated.View>
      </View>

      <CountryPicker
        visible={countryPickerVisible}
        onClose={() => setCountryPickerVisible(false)}
      />
    </View>
  );
}
