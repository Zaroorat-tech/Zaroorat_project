# Error Codes

> Status: Reviewed — 2026-07-02

Standard error response format and code catalog for all Zaroorat APIs. Every service (see [04_Architecture/Microservices.md](../04_Architecture/Microservices.md)) must use this format — no service-specific error shapes.

## Standard Error Response

```json
{
  "error": {
    "code": "ZRT-1001",
    "message": "Fare could not be calculated for the requested zone.",
    "details": { "zone_id": "..." },
    "request_id": "..."
  }
}
```

## HTTP Status Mapping

| HTTP Status | Meaning |
|---|---|
| 400 | Bad request (validation failure) |
| 401 | Unauthenticated |
| 403 | Authenticated but not authorized (RBAC failure) |
| 404 | Resource not found |
| 409 | Conflict (e.g., duplicate idempotency key, invalid state transition) |
| 422 | Business rule violation (e.g., fare floor breach attempt) |
| 500 | Unexpected server error |

## Code Ranges by Domain

| Range | Domain |
|---|---|
| ZRT-1xxx | Pricing / Fare |
| ZRT-2xxx | Ride / Dispatch |
| ZRT-3xxx | Payments / Commission |
| ZRT-4xxx | Driver Verification |
| ZRT-5xxx | Union / Partner |
| ZRT-6xxx | Safety |
| ZRT-7xxx | Identity / Auth |
| ZRT-9xxx | Generic / Cross-cutting |

## Key Error Codes

| Code | HTTP | Meaning | Related Rule |
|---|---|---|---|
| ZRT-1001 | 500 | Fare calculation failed | Blocks booking entirely — see [03_Requirements/ErrorScenarios.md](../03_Requirements/ErrorScenarios.md) ES-6, never allow booking without a fare |
| ZRT-1002 | 422 | Attempted fare below zone fare floor | BR-2, AC-2 |
| ZRT-1003 | 409 | Attempted fare change on a confirmed ride | BR-3, AC-3 |
| ZRT-1004 | 422 | Seasonal/weekend adjustment exceeds configured bound | BR-4, AC-4 |
| ZRT-2001 | 409 | Ride already has an active driver assignment | ES-16 |
| ZRT-2002 | 409 | Invalid ride state transition | FR-13 |
| ZRT-2003 | 404 | No driver available within retry window | ES-1, AC-6 |
| ZRT-2004 | 409 | Duplicate ride creation (idempotency key already used) | FR-39, NFR-6 |
| ZRT-3001 | 422 | Cash receivable exceeds available payout balance | ES-11 |
| ZRT-3002 | 502 | UPI gateway timeout/failure | ES-9, falls back to cash flow |
| ZRT-4001 | 403 | Driver not verified/active, cannot go online | BR-11, AC-11 |
| ZRT-4002 | 400 | Document rejected, resubmission required | UC-3 alternate flow |
| ZRT-5001 | 422 | No signed/pilot union agreement on file for fare-floor request | BR-9, AC-12 |
| ZRT-6001 | 202 (not an error — accepted) | SOS queued for delayed delivery | FR-32, ES-13 — included here because clients must handle this "soft" state distinctly from a hard failure |
| ZRT-7001 | 401 | OTP invalid or expired | FR-1, BR-77 |
| ZRT-7002 | 401 | Session/refresh token invalid or expired | FR-2 |
| ZRT-7003 | 401 | Max OTP verification attempts exhausted; request a new OTP | BR-78 |
| ZRT-9001 | 400 | Request validation failure (generic) | — |
| ZRT-9002 | 500 | Unexpected internal error | — |
| ZRT-9003 | 403 | Authenticated admin's role does not include the required permission (RBAC failure) | NFR-12, [07_Security/RBAC.md](../07_Security/RBAC.md) |

## Client Handling Requirements

- **Mobile apps must never surface a raw HTTP 500 or generic error to a rider/driver mid-booking or mid-trip** — map known codes (especially ZRT-1xxx, ZRT-2xxx) to the specific empty/error states defined in [02_Product](../02_Product/) journey docs, matching [03_Requirements/ErrorScenarios.md](../03_Requirements/ErrorScenarios.md).
- **`request_id` is mandatory** in every error response and must be surfaced in any in-app "report a problem" flow, so Admin can trace the exact failed request via logs.

## Adding New Codes

New codes are appended to the appropriate domain range; codes are never reused or renumbered once shipped, since client apps may already be pattern-matching on them.
