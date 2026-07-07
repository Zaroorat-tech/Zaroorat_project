import { Stack } from 'expo-router';

/**
 * Auth stack: phone → otp → permission/location
 * No headers shown; each screen owns its own back button if needed.
 */
export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="phone/index" />
      <Stack.Screen name="otp/index" />
      <Stack.Screen name="permission/location" />
    </Stack>
  );
}
