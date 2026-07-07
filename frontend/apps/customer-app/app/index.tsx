import { Redirect } from 'expo-router';

/**
 * App entry-point — purely redirects to the splash screen.
 * All navigation decisions are made inside AppInitializer, not here.
 */
export default function Index() {
  return <Redirect href={'/splash' as any} />;
}
