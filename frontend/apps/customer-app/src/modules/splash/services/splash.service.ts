import type { AppInitResult } from '../../../bootstrap/AppInitializer';
import { AppInitializer } from '../../../bootstrap/AppInitializer';

/**
 * Splash service — thin wrapper so the hook never imports bootstrap directly.
 *
 * Later: add analytics ping, remote config fetch, etc. here.
 */
export const splashService = {
  initialize: (): Promise<AppInitResult> => AppInitializer(),
};
