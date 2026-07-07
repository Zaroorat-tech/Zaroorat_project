# Audit Tables

> Status: Reviewed — 2026-07-02

Which tables are append-only/audit-grade, and why, directly supporting BR-14 (trip audit trail) and the financial-correctness requirements in [01_Business/BusinessRules.md](../01_Business/BusinessRules.md).

## Append-Only Tables

These tables never receive `UPDATE` or `DELETE` statements against existing rows — corrections are always new rows, never edits, so the historical record is never destroyed:

| Table | Service | Why Append-Only |
|---|---|---|
| `ride_state_transitions` | ride_service | The trip audit trail required by BR-14 for dispute resolution (UC-6, FR-15) — must show the true sequence of events, not a mutated current state. |
| `commission_ledger_entries` | payments_service | Financial ledger; retroactively editing a commission entry would make reconciliation and dispute resolution unreliable. Corrections use `entry_type = 'adjustment'` rows instead. |
| `sos_events` | safety_service | Safety-incident record; must reflect exactly what was triggered and when, unaltered, for both operational response and any post-incident review. |
| `fares` | pricing_service | Immutable once attached to a confirmed ride (BR-3) — enforced via application logic and a DB trigger (see [Schema.md](Schema.md)). |
| `notification_requests` / `delivery_attempts` | notification_service | Delivery audit trail — useful for diagnosing hill-station SMS/push delivery issues (NFR-18) without relying on external provider logs alone. |
| `ride_gps_traces` | ride_service | Per-ride GPS route trace (BR-14 "route", BR-29 fare-consistency, BR-47 in-trip spoofing) — appended during the trip, never edited; time-partitioned and purged after the dispute window (see [../07_Security/DataGovernance.md](../07_Security/DataGovernance.md) §6). *Added 2026-07-03.* |
| `account_status_changes` | identity_service | Suspend/deactivate/reactivate history with reason (BR-28/BR-113) — corrections are new rows. *Added 2026-07-03.* |
| `admin_audit_log` | admin_service | Every money/status-affecting admin action with before/after state (BR-120, NFR-12) — see [../07_Security/AuditLogs.md](../07_Security/AuditLogs.md). *Added 2026-07-03.* |

> **Outbox note:** the per-service `outbox` tables are append-then-mark-published (rows are inserted immutably and only `published_at` is set once) — they are an integrity mechanism, not a domain audit trail, so they are listed here for completeness but their retention follows event-delivery needs, not the audit window.

## Mutable Tables (Standard `updated_at` Pattern)

Everything else — `rides`, `driver_accounts`, `union_agreements`, `zone_rate_configs`, etc. — follows the normal `created_at`/`updated_at` pattern and can be updated in place, since their *current state* (not history) is what the application needs, and their change history is either captured elsewhere (e.g., `ride_state_transitions` captures `rides.status` history) or not required for audit purposes.

## What "Audit Trail" Must Support

Per BR-14, a trip's audit trail must be sufficient to resolve a dispute. Concretely, given a `ride_id`, the system must be able to reconstruct:

1. Full status timeline (`ride_state_transitions`)
2. The GPS route actually driven (`ride_gps_traces`) — BR-14 explicitly requires *route*, not just timestamps
3. The fare shown and charged, and whether a floor was applied (`fares`)
4. Payment method and amount (`payments`), plus any refund (`refunds`)
5. Commission calculated and rate applied (`commission_ledger_entries`), plus any dispute adjustment (`disputes` → `entry_type='adjustment'`)
6. Any SOS event tied to the trip (`sos_events`)
7. Ratings given by both parties (`ratings`)
8. Any cancellation and its reason/fee (`ride_cancellations`)

This reconstruction is what [02_Product/AdminJourney.md](../02_Product/AdminJourney.md) Dispute Handling Journey relies on, and should be exposed as a single admin-gateway endpoint rather than requiring manual cross-service querying.

## Admin Action Audit (Separate from Domain Audit)

In addition to domain-event audit tables above, every admin action that affects money or driver status (approve verification, configure fare floor, run payout, resolve dispute) must be logged separately — see [07_Security/AuditLogs.md](../07_Security/AuditLogs.md) for the admin-action audit log design, which is a security/compliance concern distinct from the domain audit trail described here.

## Retention

Audit tables are retained longer than operational data (see [BackupStrategy.md](BackupStrategy.md) retention policy) given their role in dispute resolution and potential regulatory inquiry (BR-15) — exact retention period to be finalized with Legal, defaulting to a minimum of 3 years unless a shorter period is confirmed sufficient.
