# Authentication Flow

```mermaid
graph TD
    A[Start: Unauthenticated] --> B[PhoneScreen]
    B -->|User enters 10-digit phone| C{Send OTP API}
    C -->|Success| D[OTPScreen]
    C -->|Error| B
    D -->|User enters 6-digit OTP| E{Verify OTP API}
    E -->|Error| D
    E -->|Success & Token| F[Save to AsyncStorage]
    F --> G[Update Zustand Store]
    G --> H[Redirect via NavigationResolver]
```

## Detailed Steps
1. User enters phone number.
2. Form validates length (10 digits).
3. CTA activates. User presses "Send OTP".
4. Loading state triggers, API is called.
5. On success, navigate to `/auth/otp`.
6. User enters 6 digit OTP.
7. CTA activates. User presses "Verify & Continue".
8. Loading state triggers, API is called.
9. On success, token is saved to secure storage.
10. `auth.store` is hydrated, `isAuthenticated` becomes `true`.
11. `AppInitializer` catches state change and redirects user to Permission or Home screen.
