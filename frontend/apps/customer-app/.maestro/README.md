# E2E flows (Maestro)

End-to-end user-journey tests that drive the **real app** on a device/emulator.

## Prerequisites

1. Install Maestro: `curl -fsSL https://get.maestro.mobile.dev | bash`
2. Set a native app id. `app.json` has no `android.package` / `ios.bundleIdentifier` yet — add them, then set the same value as `appId:` in each flow here (currently a placeholder `com.zaroorat.customerapp`).
3. Build & install a dev/preview build (`eas build --profile preview` or `npx expo run:android`) and have an emulator/simulator running.

## Run

```bash
maestro test .maestro/auth-login.yaml        # happy path
maestro test .maestro/auth-invalid-otp.yaml  # wrong OTP
maestro test .maestro                        # whole folder
```

## Notes

- The mock OTP is **123456** (`src/modules/authentication/api/auth.mock.ts`). Any other code triggers the "Invalid OTP" path.
- Flows select by visible text, so they track the current UI copy. If copy changes, update the selectors (or switch to `testID`s via Maestro's `id:` selector).
- These are the **top of the pyramid** — see [../TESTING.md](../TESTING.md) for the full strategy.
