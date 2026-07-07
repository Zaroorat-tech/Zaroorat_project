import AsyncStorage from '@react-native-async-storage/async-storage';

import { StorageKey } from '../constants';

// ─── Storage Service ─────────────────────────────────────────────────────────

export const storage = {
  /**
   * Read a value from AsyncStorage. Returns null if the key is missing or
   * if JSON.parse fails.
   */
  get: async <T>(key: StorageKey): Promise<T | null> => {
    try {
      const raw = await AsyncStorage.getItem(key);
      if (raw === null) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },

  /**
   * Write a value to AsyncStorage. The value is JSON-serialised so any
   * serialisable type (boolean, string, object…) is supported.
   */
  set: async <T>(key: StorageKey, value: T): Promise<void> => {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  },

  /** Remove a single key from AsyncStorage. */
  remove: async (key: StorageKey): Promise<void> => {
    await AsyncStorage.removeItem(key);
  },

  /** Wipe all keys — use only on sign-out. */
  clearAll: async (): Promise<void> => {
    await AsyncStorage.clear();
  },
};
