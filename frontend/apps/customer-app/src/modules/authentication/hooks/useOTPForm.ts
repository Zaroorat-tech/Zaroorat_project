import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthStore } from '../store/auth.store';
import { AuthApi } from '../api';
import { Routes } from '../../../core/constants/routes';
import { otpSchema, OTPFormValues } from '../validation';

const COUNTDOWN_SECONDS = 60;

export function useOTPForm() {
  const router = useRouter();
  const { phoneNumber, setUser } = useAuthStore();
  const [apiError, setApiError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const [isResending, setIsResending] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const methods = useForm<OTPFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: '' },
    mode: 'onSubmit',
  });

  const startCountdown = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) { clearInterval(timerRef.current!); return 0; }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    startCountdown();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  const onSubmit = async (data: OTPFormValues) => {
    setApiError(null);
    try {
      const result = await AuthApi.verifyOTP(phoneNumber, data.otp);
      if (result.success && result.data) {
        await setUser({ phone: phoneNumber, token: result.data.token, isFirstLogin: result.data.isFirstLogin });
        router.replace(Routes.AUTH.PERMISSION_LOCATION as any);
      } else {
        setApiError(result.message || 'Invalid OTP');
        methods.setValue('otp', ''); // Clear input on error
      }
    } catch {
      setApiError('Verification failed. Please try again.');
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setIsResending(true);
    setApiError(null);
    try {
      await AuthApi.sendOTP(phoneNumber);
      setCountdown(COUNTDOWN_SECONDS);
      methods.setValue('otp', '');
      startCountdown();
    } catch {
      setApiError('Failed to resend OTP. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  return {
    methods,
    onSubmit: methods.handleSubmit(onSubmit),
    handleResend,
    isSubmitting: methods.formState.isSubmitting,
    isResending,
    apiError,
    countdown,
    canResend: countdown === 0,
  };
}
