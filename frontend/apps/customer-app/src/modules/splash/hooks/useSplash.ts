import { useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import { splashService } from '../services/splash.service';

/**
 * useSplash — coordinates the logo animation with the async app initializer.
 *
 * Strategy:
 *  1. App init fires immediately in parallel with the animation.
 *  2. Navigation only happens once BOTH the animation AND init are done,
 *     so the intro is never cut short by a fast init.
 *  3. If init finishes before the animation, we store the route and wait.
 *  4. If the animation finishes before init, we wait for init.
 */
export function useSplash() {
  const router = useRouter();

  const targetRouteRef = useRef<string | null>(null);
  const animDoneRef = useRef(false);
  const initDoneRef = useRef(false);
  const navigatedRef = useRef(false);

  const navigate = useCallback(() => {
    if (navigatedRef.current) return;
    if (!animDoneRef.current || !initDoneRef.current) return;
    if (!targetRouteRef.current) return;

    navigatedRef.current = true;
    router.replace(targetRouteRef.current as Parameters<typeof router.replace>[0]);
  }, [router]);

  // Kick off app initializer on mount
  useEffect(() => {
    splashService
      .initialize()
      .then(({ targetRoute }) => {
        targetRouteRef.current = targetRoute;
        initDoneRef.current = true;
        navigate();
      })
      .catch(() => {
        // Fallback to phone screen on any init error
        targetRouteRef.current = '/auth/phone';
        initDoneRef.current = true;
        navigate();
      });
  }, [navigate]);

  /** Call this when the logo animation reaches its last frame. */
  const onAnimationDone = useCallback(() => {
    animDoneRef.current = true;
    navigate();
  }, [navigate]);

  return { onAnimationDone };
}
