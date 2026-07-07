import React from 'react';
import { View, Pressable } from 'react-native';
import { Text } from '../../../../shared/ui';

interface OTPHeaderProps {
  phone: string;
  dialCode: string;
  onChangeNumber: () => void;
}

/** Title block for the OTP screen: heading, the destination number, and an edit link. */
export function OTPHeader({ phone, dialCode, onChangeNumber }: OTPHeaderProps) {
  return (
    <View className="mb-8">
      <Text variant="heading2">Enter verification code</Text>
      <View className="flex-row items-center flex-wrap mt-2">
        <Text variant="body" color="secondary">Sent to </Text>
        <Text variant="body" weight="semibold" className="text-ink">{dialCode} {phone}</Text>
        <Text variant="body" color="secondary">  ·  </Text>
        <Pressable onPress={onChangeNumber} hitSlop={8}>
          <Text variant="body" color="brand" weight="semibold">Change</Text>
        </Pressable>
      </View>
    </View>
  );
}
