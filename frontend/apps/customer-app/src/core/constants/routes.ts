/**
 * Type-safe route constants for the entire customer app.
 * Use these instead of raw string literals in router.push / router.replace calls.
 */
export const Routes = {
  SPLASH: '/splash' as const,

  AUTH: {
    PHONE: '/auth/phone' as const,
    OTP: '/auth/otp' as const,
    PERMISSION_LOCATION: '/auth/permission/location' as const,
  },

  TABS: {
    HOME: '/(tabs)/home' as const,
    ACTIVITY: '/(tabs)/activity' as const,
    WALLET: '/(tabs)/wallet' as const,
    OFFERS: '/(tabs)/offers' as const,
    PROFILE: '/(tabs)/profile' as const,
  },

  MODAL: {
    SEARCH_LOCATION: '/modal/search-location' as const,
    LOCATION_PICKER: '/modal/location-picker' as const,
  },
} as const;
