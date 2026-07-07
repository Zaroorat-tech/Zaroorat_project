export const StorageKeys = {
  /** JWT or session token returned by auth API */
  AUTH_TOKEN: 'auth_token',
  /** The authenticated user's phone number */
  USER_PHONE: 'user_phone',
  /** Whether this is the very first login (controls permission onboarding) */
  IS_FIRST_LOGIN: 'is_first_login',
  /** Set to true once the user has gone through the location permission screen */
  LOCATION_PERMISSION_COMPLETED: 'location_permission_completed',
  /** User's display name (if provided) */
  USER_NAME: 'user_name',
} as const;

export type StorageKey = (typeof StorageKeys)[keyof typeof StorageKeys];
