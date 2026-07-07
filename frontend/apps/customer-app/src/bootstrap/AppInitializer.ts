import { SessionInitializer, SessionState } from './SessionInitializer';
import { PermissionInitializer, PermissionState } from './PermissionInitializer';
import { NavigationResolver } from './NavigationResolver';

export type AppInitResult = {
  targetRoute: string;
  session: SessionState;
  permission: PermissionState;
};

/**
 * Runs on every app launch (from the Splash screen).
 *
 * Fires session and permission checks in parallel, then delegates route
 * resolution to NavigationResolver. This is the ONLY place in the app
 * that decides where to send the user after the splash animation.
 *
 * No screen or hook should contain this logic.
 */
export async function AppInitializer(): Promise<AppInitResult> {
  const [session, permission] = await Promise.all([
    SessionInitializer(),
    PermissionInitializer(),
  ]);

  const targetRoute = NavigationResolver({ session, permission });

  return { targetRoute, session, permission };
}
