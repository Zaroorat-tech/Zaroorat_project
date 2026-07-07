import { Routes } from '../core/constants/routes';
import type { SessionState } from './SessionInitializer';
import type { PermissionState } from './PermissionInitializer';

type ResolverInput = {
  session: SessionState;
  permission: PermissionState;
};

/**
 * Pure function — given session and permission state, returns the exact
 * route string the user should land on after the splash screen.
 *
 * Decision tree:
 *   Not logged in          → Phone number entry
 *   Logged in, first login,
 *     location not done   → Location permission onboarding
 *   Otherwise             → Home (tabs)
 */
export function NavigationResolver({ session, permission }: ResolverInput): string {
  if (!session.isLoggedIn) {
    return Routes.AUTH.PHONE;
  }

  if (!permission.locationCompleted) {
    return Routes.AUTH.PERMISSION_LOCATION;
  }

  return Routes.TABS.HOME;
}
