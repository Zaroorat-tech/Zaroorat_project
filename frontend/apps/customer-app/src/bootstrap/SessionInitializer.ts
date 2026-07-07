import { storage } from '../core/storage/storage.service';
import { StorageKeys } from '../core/constants';

export type SessionState = {
  isLoggedIn: boolean;
  isFirstLogin: boolean;
  phone: string | null;
};

/**
 * Checks AsyncStorage for an active session.
 *
 * When real APIs are integrated, this is where you'd also validate the JWT
 * expiry and refresh if needed — without changing any screen code.
 */
export async function SessionInitializer(): Promise<SessionState> {
  const [token, isFirstLogin, phone] = await Promise.all([
    storage.get<string>(StorageKeys.AUTH_TOKEN),
    storage.get<boolean>(StorageKeys.IS_FIRST_LOGIN),
    storage.get<string>(StorageKeys.USER_PHONE),
  ]);

  return {
    isLoggedIn: !!token,
    // isFirstLogin defaults to true if the key has never been set
    isFirstLogin: isFirstLogin !== false,
    phone,
  };
}
