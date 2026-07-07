/**
 * SplashScreen — owns the animated logo intro and triggers app initialization.
 *
 * No business logic lives here. All logic is in useSplash (hook) and
 * AppInitializer (bootstrap). This screen is purely responsible for
 * rendering the LogoIntro and delegating the onDone callback.
 */
import { useSplash } from '../hooks/useSplash';
import { LogoIntro } from '../../../shared/ui/LogoIntro';

export function SplashScreen() {
  const { onAnimationDone } = useSplash();
  return <LogoIntro onDone={onAnimationDone} />;
}
