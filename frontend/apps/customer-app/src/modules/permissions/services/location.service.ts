import { storage } from '../../../core/storage/storage.service';
import { StorageKeys } from '../../../core/constants';

/**
 * Location service — mock implementation.
 *
 * When `expo-location` is added:
 *   1. `npm install expo-location`
 *   2. Replace the mock requestPermission with a real call
 *   3. No screen or hook changes required.
 */
export const locationService = {
  /**
   * Simulates requesting OS location permission.
   * Returns 'granted' always in mock mode.
   *
   * TODO: replace with expo-location when integrating real APIs.
   */
  requestPermission: async (): Promise<'granted' | 'denied' | 'blocked'> => {
    // Simulate a short delay (OS permission dialog)
    await new Promise((resolve) => setTimeout(resolve, 800));
    return 'granted';
  },

  /**
   * Marks the location permission onboarding as completed.
   * This flag gates the permission screen — once set, it never shows again.
   */
  markPermissionCompleted: async (): Promise<void> => {
    await storage.set(StorageKeys.LOCATION_PERMISSION_COMPLETED, true);
  },

  /** Reads the completion flag. */
  isPermissionCompleted: async (): Promise<boolean> => {
    const val = await storage.get<boolean>(StorageKeys.LOCATION_PERMISSION_COMPLETED);
    return val === true;
  },
};
