/**
 * Manual mock for expo-router (auto-applied to all tests).
 * `router.push/replace/back` are stable jest.fns so tests can assert navigation.
 * `clearMocks: true` in jest.config resets call history between tests.
 */
const push = jest.fn();
const replace = jest.fn();
const back = jest.fn();
const router = { push, replace, back };

module.exports = {
  __esModule: true,
  router,
  useRouter: () => router,
  useLocalSearchParams: () => ({}),
  useSegments: () => [],
  usePathname: () => '/',
  Link: 'Link',
  Redirect: () => null,
  Stack: Object.assign(() => null, { Screen: () => null }),
  Tabs: Object.assign(() => null, { Screen: () => null }),
};
