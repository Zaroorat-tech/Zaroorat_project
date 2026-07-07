import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  TextInput,
  Keyboard,
  Pressable,
} from 'react-native';
import { useWatch } from 'react-hook-form';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Text } from '../../../shared/ui';
import { Form, FormField } from '../../../shared/ui/Form';
import { theme } from '../../../core/theme';
import {
  PhoneHeader,
  PhoneInput,
  Terms,
  ContinueButton,
  CountryPicker,
} from '../components';
import { usePhoneForm } from '../hooks/usePhoneForm';

const AUTO_ADVANCE_MS = 400;

export function PhoneScreen() {
  const [countryPickerVisible, setCountryPickerVisible] = useState(false);
  const { methods, onSubmit, isSubmitting } = usePhoneForm();
  const inputRef = useRef<TextInput>(null);
  const insets = useSafeAreaInsets();

  // useWatch is a real subscription hook — reliable under the React Compiler,
  // unlike methods.watch() whose call result can be memoised and go stale.
  const phoneNumber = useWatch({ control: methods.control, name: 'phoneNumber' }) as
    | string
    | undefined;
  const isReady = (phoneNumber?.length ?? 0) === 10;

  // Keep the latest submit handler in a ref so the auto-advance effect doesn't
  // re-subscribe (and reset its timer) on every render.
  const submitRef = useRef(onSubmit);
  useEffect(() => {
    submitRef.current = onSubmit;
  }, [onSubmit]);

  // Guards against firing navigation twice (auto-advance + manual tap).
  const proceededRef = useRef(false);

  // Auto-focus once the entrance animation has settled so the keyboard rise
  // doesn't fight the card slide-up.
  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 450);
    return () => clearTimeout(t);
  }, []);

  // Re-arm the trigger whenever the number becomes incomplete again.
  useEffect(() => {
    if (!isReady) proceededRef.current = false;
  }, [isReady]);

  // Auto-advance to OTP a beat after a full 10-digit number is entered.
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

  // Manual tap — still works (e.g. if auto-advance failed and left an API error).
  const handleContinue = useCallback(() => {
    if (isSubmitting) return;
    proceededRef.current = true;
    Keyboard.dismiss();
    submitRef.current();
  }, [isSubmitting]);

  return (
    <View className="flex-1 bg-brand-hero">
      <StatusBar style="light" />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <SafeAreaView edges={['top', 'left', 'right']} style={{ backgroundColor: theme.colors.brand.hero }}>
          <PhoneHeader onHelpPress={() => {}} />
        </SafeAreaView>

        <View className="flex-1 bg-white rounded-t-3xl -mt-6 px-8 pt-8" style={theme.shadow.large}>
          <ScrollView
            className="flex-1"
            contentContainerClassName="grow"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            <Pressable onPress={Keyboard.dismiss} accessible={false} className="flex-1">
              <Animated.View entering={FadeInUp.duration(500).delay(150)}>
                <Text variant="heading2">What&apos;s your number?</Text>
                <Text variant="body" color="secondary" className="mt-2 mb-8">
                  We&apos;ll send a verification code to confirm it&apos;s you.
                </Text>

                <Form methods={methods}>
                  <FormField name="phoneNumber">
                    {({ value, onChange, onBlur, error }) => (
                      <PhoneInput
                        ref={inputRef}
                        value={value}
                        onChange={onChange}
                        onBlur={onBlur}
                        onCountryPress={() => setCountryPickerVisible(true)}
                        error={error}
                      />
                    )}
                  </FormField>

                  <Terms />
                </Form>
              </Animated.View>
            </Pressable>
          </ScrollView>

          <Animated.View
            entering={FadeInUp.duration(500).delay(250)}
            className="pt-4 bg-white"
            style={{ paddingBottom: insets.bottom + theme.spacing.m }}
          >
            <ContinueButton
              onPress={handleContinue}
              loading={isSubmitting}
              active={isReady}
              label="Continue"
            />
          </Animated.View>
        </View>
      </KeyboardAvoidingView>

      <CountryPicker
        visible={countryPickerVisible}
        onClose={() => setCountryPickerVisible(false)}
      />
    </View>
  );
}
