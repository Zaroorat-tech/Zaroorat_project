import { storage } from '../core/storage/storage.service';
import { StorageKeys } from '../core/constants';

export type PermissionState = {
  /** True once the user has seen and acted on the location permission screen. */
  locationCompleted: boolean;
};

/**
 * Reads the local flag that tracks whether the location onboarding screen
 * has been shown. This is purely a UX flag — it does NOT reflect the actual
 * OS permission status (granted / denied / undetermined).
 *
 * We follow the Rapido pattern: show the screen once → set the flag →
 * never show again, regardless of what the user chose.
 */
export async function PermissionInitializer(): Promise<PermissionState> {
  const locationCompleted = await storage.get<boolean>(
    StorageKeys.LOCATION_PERMISSION_COMPLETED,
  );

  return {
    locationCompleted: locationCompleted === true,
  };
}
