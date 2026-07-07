import React, { useCallback, useEffect, useRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  TouchableOpacity,
  Pressable,
  Keyboard,
} from 'react-native';
import { useWatch } from 'react-hook-form';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Form, FormField } from '../../../shared/ui/Form';
import { Text } from '../../../shared/ui';
import { theme } from '../../../core/theme';
import { OTPHeader, OTPInput, ContinueButton, ResendButton } from '../components';
import { useOTPForm } from '../hooks/useOTPForm';
import { useAuthStore } from '../store/auth.store';
import { Routes } from '../../../core/constants/routes';

const AUTO_SUBMIT_MS = 300;
const WHATSAPP_GREEN = '#25D366';
const WHATSAPP_TEXT = '#128C7E';

export function OTPScreen() {
  const router = useRouter();
  const { phoneNumber, selectedCountry } = useAuthStore();
  const insets = useSafeAreaInsets();

  const {
    methods,
    onSubmit,
    handleResend,
    isSubmitting,
    isResending,
    apiError,
    countdown,
    canResend,
  } = useOTPForm();

  // Real subscription hook — reliable under the React Compiler.
  const otp = useWatch({ control: methods.control, name: 'otp' }) as string | undefined;
  const isComplete = (otp?.length ?? 0) === 6;

  const submitRef = useRef(onSubmit);
  useEffect(() => {
    submitRef.current = onSubmit;
  }, [onSubmit]);

  const proceededRef = useRef(false);

  // Re-arm when the code becomes incomplete (e.g. cleared after a failed verify).
  useEffect(() => {
    if (!isComplete) proceededRef.current = false;
  }, [isComplete]);

  // Auto-submit shortly after the 6th digit lands.
  useEffect(() => {
    if (!isComplete || isSubmitting || proceededRef.current) return;
    const t = setTimeout(() => {
      if (proceededRef.current) return;
      proceededRef.current = true;
      Keyboard.dismiss();
      submitRef.current();
    }, AUTO_SUBMIT_MS);
    return () => clearTimeout(t);
  }, [isComplete, isSubmitting]);

  const handleVerify = useCallback(() => {
    if (isSubmitting) return;
    proceededRef.current = true;
    Keyboard.dismiss();
    submitRef.current();
  }, [isSubmitting]);

  const changeNumber = () => router.replace(Routes.AUTH.PHONE as any);

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <SafeAreaView edges={['top', 'left', 'right']} style={{ backgroundColor: theme.colors.white }}>
          {/* App bar */}
          <View className="flex-row items-center px-6 py-3">
            <TouchableOpacity
              onPress={() => router.back()}
              className="-ml-2 mr-1 p-2"
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Text variant="heading3" color="primary">←</Text>
            </TouchableOpacity>
            <Text variant="heading3" className="flex-1">Verify OTP</Text>
            <TouchableOpacity
              className="flex-row items-center gap-1 bg-white border border-line rounded-full pl-1 pr-3 py-1"
              accessibilityRole="button"
              accessibilityLabel="Help"
            >
              <View className="w-[22px] h-[22px] rounded-full border-[1.5px] border-brand items-center justify-center">
                <Text variant="bodySmall" weight="bold" color="brand">?</Text>
              </View>
              <Text variant="bodySmall" weight="semibold" color="brand">Help</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>

        <View className="flex-1 px-8 pt-6">
          <ScrollView
            className="flex-1"
            contentContainerClassName="grow"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            <Animated.View entering={FadeInUp.duration(500).delay(120)}>
              <OTPHeader
                phone={phoneNumber}
                dialCode={selectedCountry.dialCode}
                onChangeNumber={changeNumber}
              />

              <Form methods={methods}>
                <FormField name="otp">
                  {({ value, onChange, error }) => (
                    <OTPInput autoFocus value={value} onChange={onChange} error={error} />
                  )}
                </FormField>
              </Form>

              {apiError ? (
                <View className="mt-4 rounded-xl bg-danger-light px-4 py-3">
                  <Text variant="bodySmall" color="error" weight="medium" align="center">
                    {apiError}
                  </Text>
                </View>
              ) : null}

              {/* Resend + alternative channel */}
              <View className="mt-8 items-center gap-3">
                <ResendButton
                  canResend={canResend}
                  seconds={countdown}
                  loading={isResending}
                  onPress={handleResend}
                />

                {/* WhatsApp delivery isn't wired to the API yet — falls back to a
                    standard resend (shares the same cooldown). */}
                <Pressable
                  onPress={handleResend}
                  className="flex-row items-center justify-center gap-2 self-center px-5 h-11 rounded-full border bg-white"
                  style={{ borderColor: WHATSAPP_GREEN }}
                  accessibilityRole="button"
                  accessibilityLabel="Send code via WhatsApp"
                >
                  <View className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: WHATSAPP_GREEN }} />
                  <Text variant="bodySmall" weight="semibold" style={{ color: WHATSAPP_TEXT }}>
                    Send via WhatsApp
                  </Text>
                </Pressable>

                <Text variant="caption" color="tertiary" align="center" className="mt-1 px-4 leading-[18px]">
                  By tapping “Send via WhatsApp”, you agree to receive important
                  communications such as OTP and payment details over WhatsApp.
                </Text>
              </View>
            </Animated.View>
          </ScrollView>

          <Animated.View
            entering={FadeInUp.duration(500).delay(220)}
            className="pt-4 bg-white"
            style={{ paddingBottom: insets.bottom + theme.spacing.m }}
          >
            <ContinueButton
              onPress={handleVerify}
              loading={isSubmitting}
              active={isComplete}
              label="Verify"
            />
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
