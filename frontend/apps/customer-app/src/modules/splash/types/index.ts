/** Possible states of the splash orchestration. */
export type SplashPhase = 'animating' | 'init_pending' | 'navigating';

export type SplashState = {
  phase: SplashPhase;
  targetRoute: string | null;
};
