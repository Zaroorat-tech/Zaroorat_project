export const env = {
  // Using Expo's standard env variable prefix
  API_URL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000',
  ENV: process.env.EXPO_PUBLIC_ENV || 'development',
  IS_PRODUCTION: process.env.EXPO_PUBLIC_ENV === 'production',
  VERSION: process.env.EXPO_PUBLIC_VERSION || '1.0.0',
} as const;
