import { create } from 'zustand';
import { storage } from '../../../core/storage/storage.service';
import { StorageKeys } from '../../../core/constants';
import type { AuthUser, Country } from '../types';
import { DEFAULT_COUNTRY } from '../../../core/constants/country';

type AuthStore = {
  // State
  user: AuthUser | null;
  selectedCountry: Country;
  phoneNumber: string;

  // Actions
  setPhoneNumber: (phone: string) => void;
  setSelectedCountry: (country: Country) => void;
  setUser: (user: AuthUser) => Promise<void>;
  signOut: () => Promise<void>;
};

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  selectedCountry: DEFAULT_COUNTRY,
  phoneNumber: '',

  setPhoneNumber: (phone) => set({ phoneNumber: phone }),
  setSelectedCountry: (country) => set({ selectedCountry: country }),

  setUser: async (user) => {
    // Persist session to AsyncStorage
    await Promise.all([
      storage.set(StorageKeys.AUTH_TOKEN, user.token),
      storage.set(StorageKeys.USER_PHONE, user.phone),
      storage.set(StorageKeys.IS_FIRST_LOGIN, user.isFirstLogin),
    ]);
    set({ user });
  },

  signOut: async () => {
    await storage.clearAll();
    set({ user: null, phoneNumber: '' });
  },
}));
