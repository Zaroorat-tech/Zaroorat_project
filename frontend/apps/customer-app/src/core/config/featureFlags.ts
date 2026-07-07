import { env } from './env';

export const featureFlags = {
  enableMockAuth: !env.IS_PRODUCTION,
  enableNewHomeLayout: true,
  enableReferral: false,
} as const;
