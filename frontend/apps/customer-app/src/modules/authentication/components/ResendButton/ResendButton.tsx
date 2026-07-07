import React from 'react';
import { Pressable, ActivityIndicator } from 'react-native';
import { Text } from '../../../../shared/ui';
import { theme } from '../../../../core/theme';

interface ResendButtonProps {
  canResend: boolean;
  seconds: number;
  loading?: boolean;
  onPress: () => void;
}

/** Resend pill — shows the countdown while locked, becomes tappable at 0:00. */
export function ResendButton({ canResend, seconds, loading, onPress }: ResendButtonProps) {
  const label = loading
    ? 'Sending…'
    : canResend
      ? 'Resend code'
      : `Resend code in 0:${seconds.toString().padStart(2, '0')}`;

  return (
    <Pressable
      onPress={onPress}
      disabled={!canResend || loading}
      accessibilityRole="button"
      accessibilityState={{ disabled: !canResend || loading }}
      className={`flex-row items-center justify-center gap-2 self-center px-5 h-11 rounded-full border ${
        canResend ? 'border-brand bg-brand/5' : 'border-line bg-surface'
      }`}
    >
      {loading ? <ActivityIndicator size="small" color={theme.colors.brand.primary} /> : null}
      <Text variant="bodySmall" weight="semibold" color={canResend ? 'brand' : 'secondary'}>
        {label}
      </Text>
    </Pressable>
  );
}
