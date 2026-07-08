import '../global.css';

import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';

// Keep native OS splash visible until the animated intro takes over.
// The SplashScreen module (LogoIntro) calls hideAsync() once the WebView renders.
SplashScreen.preventAutoHideAsync().catch(() => {});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <SafeAreaProvider>
          <QueryClientProvider client={queryClient}>
            <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
              {/* Entry — redirect only */}
              <Stack.Screen name="index" />
              {/* Splash animation */}
              <Stack.Screen name="splash/index" />
              {/* Auth flow (phone → otp → permission) */}
              <Stack.Screen name="auth" />
              {/* Main tabs */}
              <Stack.Screen name="(tabs)" />
              {/* Modals */}
              <Stack.Screen
                name="modal/search-location"
                options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
              />
              <Stack.Screen
                name="modal/location-picker"
                options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
              />
            </Stack>
          </QueryClientProvider>
        </SafeAreaProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
