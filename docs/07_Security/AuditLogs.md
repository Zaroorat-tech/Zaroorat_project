# Audit Logs

> Status: Reviewed — 2026-07-02

Security/admin-action audit logging — distinct from the **domain** audit trail in [05_Database/AuditTables.md](../05_Database/AuditTables.md) (which records *what happened to a ride/payment*). This document covers *who did what in the system*, particularly administrative actions, per NFR-12.

## What Gets Logged

Every action that meets any of these criteria is logged:

- Any admin action affecting money (payout runs, fare/commission configuration, dispute resolution with fare adjustment) — NFR-12
- Any admin action affecting driver status (verification approve/reject, deactivation) — BR-11 related
- Any admin action affecting union agreements or fare-floor authorization — BR-9, the most commercially sensitive write path in the system
- Authentication events: login, logout, refresh-token reuse detection ([RefreshTokens.md](RefreshTokens.md))
- RBAC permission denials (repeated denials may indicate a compromised or misconfigured account)
- Secrets access by human operators ([Secrets.md](Secrets.md))

## Log Entry Structure

```json
{
  "id": "uuid",
  "actor_id": "uuid",
  "actor_role": "admin",
  "actor_sub_role": "pricing_admin",
  "action": "zone.fare_floor.update",
  "resource_type": "zone",
  "resource_id": "uuid",
  "before_state": { "fare_floor": null },
  "after_state": { "fare_floor": 150.00 },
  "request_id": "uuid",
  "ip_address": "...",
  "timestamp": "..."
}
```

`before_state`/`after_state` matter specifically for the fare-floor and commission-rate cases — a bare "what endpoint was called" log isn't sufficient to reconstruct *what changed*, which is what a post-incident review or union dispute would actually need.

## Storage

Audit logs are stored append-only (same principle as [05_Database/AuditTables.md](../05_Database/AuditTables.md)) in a dedicated store, separate from operational service databases, so a compromised service can't be used to tamper with its own audit trail. Retained for a minimum of 3 years, aligned with the domain audit retention policy in [05_Database/AuditTables.md](../05_Database/AuditTables.md) and pending final confirmation from Legal per BR-15.

## What Is Explicitly Excluded

- OTP codes, raw JWTs/refresh tokens, and any secret values are never written to audit logs, even redacted-looking (to avoid partial-value leakage) — see [Authentication.md](Authentication.md) and [Secrets.md](Secrets.md).
- Full request/response bodies are not logged wholesale (would duplicate PII across two systems unnecessarily) — only the structured before/after state relevant to the action.

## Access to Audit Logs

Read access to audit logs is itself RBAC-restricted (Super Admin and a dedicated Security/Compliance function, see [RBAC.md](RBAC.md)) — audit logs are a control that must not be readable (or alterable) by the same broad set of admins whose actions they record.

## Relationship to Domain Audit Trail

| | Domain Audit Trail | Admin Action Audit Log (this doc) |
|---|---|---|
| Owned by | Each service (e.g., `ride_state_transitions` in ride-service) | Centralized, cross-service |
| Records | What happened to a business entity (ride, fare, payment) | Who took an administrative action and what changed |
| Primary consumer | Dispute resolution ([02_Product/AdminJourney.md](../02_Product/AdminJourney.md)) | Security review, compliance, insider-risk investigation |
| Referenced by | BR-14 | NFR-12 |

Both matter for a full incident reconstruction — e.g., resolving whether a fare-floor change (this log) caused a specific ride's fare dispute (domain audit trail) requires cross-referencing both.
