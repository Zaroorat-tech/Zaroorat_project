# Testing strategy — Zaroorat customer-app

A testing pyramid: many fast unit/component tests, fewer integration tests, a
thin layer of end-to-end journeys. Everything below **runs today** unless marked
_pending_.

```
              E2E  (Maestro)            ← .maestro/  (specs; run on a device)
        Integration (screens)           ← 7 tests
     Component (RNTL render)            ← 25 tests
   Unit (logic · store · api)          ← 38 tests
```

**Status: 70 automated tests across 13 suites, all green. ~82% statement coverage on the auth module.**

## Tools

| Layer | Tool | Where |
|---|---|---|
| Unit / component / integration | **Jest** + **jest-expo** | `jest.config.js`, `jest.setup.js` |
| Component & screen rendering | **React Native Testing Library** | `*/__tests__/*.test.tsx` |
| API mocking (future real client) | **MSW** | `src/test-utils/msw/` _(scaffolding)_ |
| E2E user journeys | **Maestro** | `.maestro/` _(pending device)_ |
| Types | **TypeScript** | `npm run typecheck` |
| Lint / format | **ESLint** / **Prettier** | `npm run lint` / `npm run format` |
| CI | **GitHub Actions** | `.github/workflows/ci.yml` |

## Commands

```bash
npm test                 # all unit + component + integration
npm run test:watch       # watch mode
npm run test:coverage    # + coverage report & thresholds gate
npm run typecheck        # tsc --noEmit
npm run lint             # eslint
npm run format:check     # prettier --check
```

## What each layer covers

### 1. Unit (`*.test.ts`)
Pure logic, no rendering.
- **Validation** — phone (exactly 10 digits) & OTP (exactly 6 digits) schemas, `REGEX`.
- **API** — `AuthApi.sendOTP/verifyOTP` (fake timers), `AuthMapper`, `authMockData`.
- **Store** — Zustand auth store: defaults, setters, `setUser` persistence, `signOut`.
- **Constants** — `COUNTRIES` single-source integrity (unique codes, `GB` not `UK`).

### 2. Component (`*.test.tsx`, RNTL)
One component in isolation, asserting behavior not styles.
`ContinueButton`, `OTPInput` (digit sanitization, cap, filled boxes), `PhoneInput`
(sanitize, 10-cap, country tap), `Terms` (opens links), `ResendButton` (countdown →
tappable), `OTPHeader`, `CountryPicker` (select → store + close).

### 3. Integration (`*.integration.test.tsx`)
Whole screen: input → form state → validation → navigation, with a mocked router.
- **PhoneScreen** — Continue stays disabled < 10 digits; enables + **auto-advances** to `/auth/otp` at 10; country picker opens.
- **OTPScreen** — shows destination number; **auto-verifies** `123456` → routes to permission screen; wrong code shows "Invalid OTP" and does not navigate; "Change" → `/auth/phone`.

### 4. E2E (Maestro) — _pending device/emulator_
`.maestro/auth-login.yaml` (phone → OTP → permission) and `auth-invalid-otp.yaml`.
Drives the real build. See [.maestro/README.md](.maestro/README.md).

## Key test-infra decisions (see `jest.setup.js`)

- **RNTL v14 `render` is async** → `await render(...)` in every component/integration test.
- **Reanimated** is mocked synchronously (layout animations are no-ops).
- **Mocks with no JSX/`createElement`** — NativeWind's babel transform injects interop into any `createElement` inside a hoisted `jest.mock` factory, so mocks use plain host-tag strings / value refs.
- **expo-router** is a manual mock (`__mocks__/expo-router.js`) with stable `router.push/replace/back` for navigation assertions.

## Coverage

Gated in CI via `coverageThreshold` (statements 80 / branches 65 / functions 78 / lines 80),
scoped to the tested surface (`collectCoverageFrom` → auth module + country/storage).

| Area | Target |
|---|---|
| Business logic / hooks | 90%+ |
| Utils / API services | 90%+ |
| Components | 80%+ |
| Critical auth flow (integration/E2E) | 100% of happy + error paths |

## Pending / not run in this environment

- **E2E on real devices** (Maestro needs an emulator + a native build; add `android.package` / `ios.bundleIdentifier` and an EAS preview build).
- **MSW enablement** — handlers/server are ready; wiring into jest needs a `.mjs` transform override (see `src/test-utils/msw/README.md`). Use it when `AuthApi` becomes a real network client.
- **Performance & device matrix** (Flipper / Xcode Instruments / real Samsung·Pixel·iPhone) — manual, pre-release.
