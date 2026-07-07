# JWT

> Status: Reviewed — 2026-07-02

Access token structure issued by `identity-service` (see [06_APIs/Authentication.md](../06_APIs/Authentication.md)) and validated by every service via the API Gateway.

## Token Structure

```json
{
  "sub": "uuid",           // user id
  "role": "rider|driver|admin",
  "admin_sub_role": "verification_reviewer|pricing_admin|finance|super_admin",  // present only if role=admin
  "iat": 1751462400,
  "exp": 1751463300,       // 15-minute expiry
  "jti": "uuid"            // unique token id, for revocation checks
}
```

Signed with RS256 (asymmetric) so the API Gateway and each service can verify tokens with a public key without needing the private signing key — reduces blast radius if a single service is compromised.

## Expiry

- **Access token:** 15 minutes (NFR-13). Short-lived by design — a compromised access token has a small window of usefulness.
- **Refresh token:** see [RefreshTokens.md](RefreshTokens.md) for rotation policy.

## Claims Used for Authorization

- `role` and `admin_sub_role` drive RBAC checks (see [RBAC.md](RBAC.md)) at both the API Gateway (coarse: is this an admin endpoint) and service level (fine: does this admin sub-role have this specific permission).
- `sub` is used to scope data access — e.g., a rider can only fetch their own trip history ([06_APIs/CustomerAPI.md](../06_APIs/CustomerAPI.md) `GET /customer/trips`), enforced by comparing `sub` against the resource owner, not by trusting a client-supplied user ID.

## Revocation

Since JWTs are stateless and can't be individually invalidated before expiry, revocation (e.g., driver deactivation, BR-11/FR-26 enforcement) relies on:

1. Short expiry (15 minutes) bounding the exposure window.
2. A `jti` denylist check for immediate revocation cases (e.g., a driver flagged for fraud, ES-15) — checked at the API Gateway against a Redis-backed denylist, cleared automatically after the token's natural expiry.

## Verification

Every service validates the token signature and expiry independently at the API Gateway layer before a request reaches any service — services trust the Gateway-validated claims rather than re-verifying the signature per-service, keeping verification logic in one place.

## Related

- [RefreshTokens.md](RefreshTokens.md) — how a new access token is obtained without re-authenticating
- [RBAC.md](RBAC.md) — how `role`/`admin_sub_role` map to permissions
- [06_APIs/Authentication.md](../06_APIs/Authentication.md) — the API contract that issues these tokens
