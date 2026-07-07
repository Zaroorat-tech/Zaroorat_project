# Refresh Tokens

> Status: Reviewed — 2026-07-02

How a client obtains a new [JWT.md](JWT.md) access token without repeating OTP verification (FR-2), balancing the low-friction requirement in [00_Project_Overview/Goals.md](../00_Project_Overview/Goals.md) (drivers/riders shouldn't have to re-authenticate constantly, especially given connectivity friction) against session-security best practice.

## Design

- Refresh tokens are **opaque** (not JWTs) — a random, high-entropy string, stored hashed (never plaintext) in `identity_service.sessions` (see [05_Database/Schema.md](../05_Database/Schema.md)).
- **Lifetime:** 30 days, sliding — each successful refresh extends the expiry, so an actively-used session doesn't force re-login, but a fully abandoned session eventually expires.
- **Rotation:** every refresh issues a *new* refresh token and invalidates the old one (rotation-on-use). This limits the damage of a leaked refresh token — it can be used once before rotation, after which reuse is detectable.

## Reuse Detection

If a refresh token is used after it has already been rotated (i.e., someone is replaying an old token), the entire session family is invalidated and the user is forced to re-authenticate via OTP — this is the standard signal of a potentially stolen refresh token and is treated as a security event, logged per [AuditLogs.md](AuditLogs.md).

## Storage on Client

- **Mobile apps:** refresh token stored in platform secure storage (Android Keystore-backed encrypted storage), never in plain SharedPreferences/AsyncStorage.
- **Admin console (web):** refresh token stored in an `httpOnly`, `Secure`, `SameSite=Strict` cookie — never accessible to JavaScript, mitigating XSS-based token theft (see [OWASP.md](OWASP.md)).

## Connectivity Consideration

Given the hill-station connectivity constraints called out throughout this project (see [00_Project_Overview/Vision.md](../00_Project_Overview/Vision.md)), the 15-minute access token / 30-day refresh token balance is deliberate: a rider shouldn't be forced through OTP re-verification (which itself requires connectivity to receive an SMS) in the middle of a low-signal trip just because their 15-minute access token expired — the refresh flow must work opportunistically whenever connectivity is available, without blocking the core booking/trip flow if it temporarily can't reach identity-service (client caches the still-valid access token and retries refresh in the background).

## Logout

`POST /auth/logout` ([06_APIs/Authentication.md](../06_APIs/Authentication.md)) immediately invalidates the current refresh token server-side, in addition to the client discarding both tokens locally.

## Related

- [JWT.md](JWT.md) — access token structure and expiry
- [RBAC.md](RBAC.md) — role claims carried through the auth flow
