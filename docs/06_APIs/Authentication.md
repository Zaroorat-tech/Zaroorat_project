# Authentication API

> Status: Reviewed — 2026-07-02

Covers `identity-service` per [04_Architecture/LLD.md](../04_Architecture/LLD.md). Full security model (JWT structure, refresh rotation, RBAC) lives in [07_Security](../07_Security/) — this document is the API contract.

## POST /auth/otp/request

Request an OTP for phone-based login/registration (FR-1).

**Request**
```json
{ "phone_number": "+91XXXXXXXXXX" }
```

**Response `200`**
```json
{ "otp_request_id": "uuid", "expires_in_seconds": 300 }
```

**Errors:** ZRT-9001 (invalid phone format)

## POST /auth/otp/verify

**Request**
```json
{ "otp_request_id": "uuid", "otp_code": "123456" }
```

**Response `200`**
```json
{
  "access_token": "jwt...",
  "refresh_token": "opaque...",
  "expires_in_seconds": 900,
  "user": { "id": "uuid", "role": "rider|driver|admin", "is_new_user": true }
}
```

**Errors:** ZRT-7001 (invalid/expired OTP, BR-77), ZRT-7003 (max verification attempts exhausted — BR-78, default 5; client must request a fresh OTP rather than retry the same code)

## POST /auth/token/refresh

**Request**
```json
{ "refresh_token": "opaque..." }
```

**Response `200`**
```json
{ "access_token": "jwt...", "expires_in_seconds": 900 }
```

**Errors:** ZRT-7002 (invalid/expired refresh token — client must re-authenticate via OTP)

## POST /auth/logout

Invalidates the current refresh token. **Response `204`**.

## Authorization Header

All authenticated endpoints across every service (see [06_APIs](.)) require:
```
Authorization: Bearer <access_token>
```

Token structure and claims (role, user_id, expiry) detailed in [07_Security/JWT.md](../07_Security/JWT.md). Refresh rotation policy in [07_Security/RefreshTokens.md](../07_Security/RefreshTokens.md).

## Rate Limiting

OTP request endpoint is rate-limited per phone number (e.g., 3 requests per 10 minutes) to prevent abuse — exact limits owned by [07_Security](../07_Security/), enforced at the API Gateway.

## Admin Authentication

Admin console users authenticate through the same OTP flow with `role: admin` and an additional RBAC sub-role claim (see [07_Security/RBAC.md](../07_Security/RBAC.md)) — no separate admin auth endpoint, to avoid maintaining two authentication code paths.
