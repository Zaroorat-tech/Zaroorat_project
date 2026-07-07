# Authentication

> Status: Reviewed — 2026-07-02

Security design behind the API contract in [06_APIs/Authentication.md](../06_APIs/Authentication.md). Where that document defines the endpoints, this document defines the security properties they must satisfy.

## Authentication Method: Phone OTP

Phone number + OTP is the sole authentication method for riders and drivers (FR-1) — no passwords. This is a deliberate fit for the target market: phone numbers are the natural identity anchor for this user base, and password-based auth adds friction and a credential-management burden (reset flows, breach exposure) with little benefit given SMS OTP is already required infrastructure for other notifications (see [06_APIs/NotificationAPI.md](../06_APIs/NotificationAPI.md)).

## OTP Security Properties

- **6-digit numeric OTP**, single-use, expires in 5 minutes (see [06_APIs/Authentication.md](../06_APIs/Authentication.md)).
- **Rate limited** per phone number (e.g., 3 requests / 10 minutes) and per source IP, to prevent SMS-bombing abuse and brute-force guessing.
- **Attempt limiting:** an `otp_request_id` is invalidated after 5 failed verification attempts, forcing a new OTP request rather than allowing unlimited guesses against a single code.
- OTP codes are never logged in plaintext anywhere, including application logs (see [AuditLogs.md](AuditLogs.md) exclusions).

## Admin Authentication

Admin console users go through the same OTP flow (see [06_APIs/Authentication.md](../06_APIs/Authentication.md) "Admin Authentication") but with additional requirements given the sensitivity of admin access:

- Admin phone numbers must be pre-registered by a Super Admin (see [RBAC.md](RBAC.md)) — no self-service admin account creation, unlike rider/driver registration.
- Admin sessions have a shorter refresh-token lifetime than rider/driver sessions (7 days vs. 30 days) given the higher blast radius of a compromised admin session.

## Session Issuance

On successful OTP verification, `identity-service` issues an access token ([JWT.md](JWT.md)) and refresh token ([RefreshTokens.md](RefreshTokens.md)) pair, with the user's `role` (and `admin_sub_role` if applicable, per [RBAC.md](RBAC.md)) embedded as claims.

## Device Binding (Future Consideration)

Not implemented at MVP: binding a session to a specific device fingerprint would add security but also friction for drivers who may share devices in early market conditions — flagged as a Phase 2+ consideration once real fraud patterns (if any) are observed, rather than built speculatively.

## Related

- [06_APIs/Authentication.md](../06_APIs/Authentication.md) — API contract
- [JWT.md](JWT.md), [RefreshTokens.md](RefreshTokens.md) — token mechanics
- [RBAC.md](RBAC.md) — what an authenticated identity can do
- [ThreatModel.md](ThreatModel.md) — OTP-specific threats (SIM swap, SMS interception) and mitigations
