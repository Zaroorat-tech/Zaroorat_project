import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../auth.store';
import { DEFAULT_COUNTRY, COUNTRIES } from '../../../../core/constants/country';
import { StorageKeys } from '../../../../core/constants';

const reset = () =>
  useAuthStore.setState({ user: null, phoneNumber: '', selectedCountry: DEFAULT_COUNTRY });

describe('auth.store', () => {
  beforeEach(async () => {
    reset();
    await AsyncStorage.clear();
  });

  it('starts with sensible defaults', () => {
    const s = useAuthStore.getState();
    expect(s.user).toBeNull();
    expect(s.phoneNumber).toBe('');
    expect(s.selectedCountry.dialCode).toBe('+91');
  });

  it('setPhoneNumber updates the number', () => {
    useAuthStore.getState().setPhoneNumber('6005774525');
    expect(useAuthStore.getState().phoneNumber).toBe('6005774525');
  });

  it('setSelectedCountry updates the country', () => {
    const us = COUNTRIES.find((c) => c.code === 'US')!;
    useAuthStore.getState().setSelectedCountry(us);
    expect(useAuthStore.getState().selectedCountry.dialCode).toBe('+1');
  });

  it('setUser persists the session to storage', async () => {
    await useAuthStore.getState().setUser({
      phone: '6005774525',
      token: 'tok_123',
      isFirstLogin: true,
    });

    expect(useAuthStore.getState().user?.token).toBe('tok_123');
    expect(await AsyncStorage.getItem(StorageKeys.AUTH_TOKEN)).toBe(JSON.stringify('tok_123'));
    expect(await AsyncStorage.getItem(StorageKeys.USER_PHONE)).toBe(JSON.stringify('6005774525'));
  });

  it('signOut clears the user and storage', async () => {
    useAuthStore.getState().setPhoneNumber('6005774525');
    await useAuthStore.getState().setUser({ phone: '6005774525', token: 't', isFirstLogin: false });

    await useAuthStore.getState().signOut();

    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().phoneNumber).toBe('');
    expect(await AsyncStorage.getItem(StorageKeys.AUTH_TOKEN)).toBeNull();
  });
});
