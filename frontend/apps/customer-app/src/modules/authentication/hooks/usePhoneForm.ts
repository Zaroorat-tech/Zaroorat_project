import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthStore } from '../store/auth.store';
import { AuthApi } from '../api';
import { Routes } from '../../../core/constants/routes';
import { phoneSchema, PhoneFormValues } from '../validation';

export function usePhoneForm() {
  const router = useRouter();
  const { setPhoneNumber } = useAuthStore();
  const [apiError, setApiError] = useState<string | null>(null);

  const methods = useForm<PhoneFormValues>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phoneNumber: '' },
    mode: 'onSubmit',
  });

  const onSubmit = async (data: PhoneFormValues) => {
    setApiError(null);
    try {
      const result = await AuthApi.sendOTP(data.phoneNumber);
      if (result.success) {
        setPhoneNumber(data.phoneNumber); // Save to store temporarily for OTP screen
        router.push(Routes.AUTH.OTP as any);
      } else {
        setApiError(result.message || 'Failed to send OTP');
      }
    } catch {
      setApiError('Network error. Please try again.');
    }
  };

  return {
    methods,
    onSubmit: methods.handleSubmit(onSubmit),
    isSubmitting: methods.formState.isSubmitting,
    apiError,
  };
}
