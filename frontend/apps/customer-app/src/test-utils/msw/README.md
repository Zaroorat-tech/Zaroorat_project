# MSW (API mocking) — scaffolding

`handlers.ts` and `server.ts` define network mocks for the auth API, ready for
when `AuthApi` switches from its in-memory mock to a real `fetch`/axios client.

## Status

Type-checked and importable, **not yet wired into the jest run**. jest-expo's
transform pipeline doesn't process MSW's `.mjs`-only transitive deps (e.g.
`rettime`) out of the box. To enable running MSW tests, extend the jest config:

```js
// jest.config.js
const preset = require('jest-expo/jest-preset');
module.exports = {
  ...preset,
  transform: { ...preset.transform, '^.+\\.mjs$': 'babel-jest' },
  transformIgnorePatterns: [
    '/node_modules/(?!(.pnpm|react-native|@react-native|@react-native-community|expo|@expo|@expo-google-fonts|react-navigation|@react-navigation|@sentry/react-native|native-base|msw|@mswjs|rettime|until-async|strict-event-emitter|outvariant|headers-polyfill|is-node-process|@open-draft|@bundled-es-modules))',
    '/node_modules/react-native-reanimated/plugin/',
  ],
  moduleNameMapper: {
    '^msw/node$': '<rootDir>/node_modules/msw/lib/node/index.js',
    '^msw$': '<rootDir>/node_modules/msw/lib/core/index.js',
  },
};
```

## Usage (once enabled)

```ts
import { server } from '../test-utils/msw/server';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
// ...then test the real fetch-based AuthApi client against the handlers.
```

Until then, `AuthApi` is deterministic (in-memory) and covered directly by
`api/__tests__/auth.api.test.ts` + the screen integration tests.
