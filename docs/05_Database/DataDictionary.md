# Data Dictionary

> Status: Reviewed — 2026-07-02

Column-level definitions for the highest-consequence tables from [Schema.md](Schema.md) — pricing, commission, and safety data, where ambiguity has real cost. Not every column in every table is repeated here; this covers what needs more than the table listing in Schema.md already conveys.

## rides (ride_service)

| Column | Type | Description |
|---|---|---|
| `id` | uuid | Primary key. UUID (not auto-increment int) chosen so ride IDs can be generated client-side for idempotency purposes before the server confirms creation (supports FR-39 retry-safe booking). |
| `rider_id` | uuid | References `identity_service.users.id` logically (no DB FK, see [NamingConvention.md](NamingConvention.md)). |
| `status` | ride_status enum | One of: `requested`, `searching`, `driver_assigned`, `driver_accepted`, `driver_arriving`, `driver_arrived`, `started`, `in_progress`, `completed`, `payment_completed`, `closed`, `cancelled` (BR-56). Transitions enforced in application logic per the state machine in [04_Architecture/LLD.md](../04_Architecture/LLD.md), never skipped (BR-57). |
| `cancellation_reason` | text, nullable | One of: `rider`, `driver`, `no_driver_found`, `timeout`, `payment_failed` (BR-88). Set only when `status = cancelled`; `NULL` otherwise. |
| `zone_id` | uuid | References a zone defined in pricing_service; determines which `zone_rate_configs` row applies. |
| `idempotency_key` | text | Client-supplied key preventing duplicate ride creation on retried requests over unreliable connections (NFR-6). Unique constraint enforced. |
| `fixed_fare_route_id` | uuid, nullable | Set only for tourist-corridor bookings using a predefined route (BR-5); null for standard distance-calculated rides. |

## fares (pricing_service)

| Column | Type | Description |
|---|---|---|
| `calculated_amount` | numeric(10,2) | Raw output of base+distance+time calculation, before floor/adjustment logic. Retained even when `final_amount` differs, for auditability of *why* a fare ended up where it did. |
| `floor_applied` | boolean | True if the zone fare floor (BR-2) was the binding constraint rather than the raw calculation. |
| `final_amount` | numeric(10,2) | The fare actually shown to and charged to the rider. Immutable once written (BR-3) — see [Schema.md](Schema.md) trigger note. |

**Why `numeric`, not `float`, for all money columns:** floating-point rounding error is unacceptable for anything feeding commission/payout math (BR-7, BR-8) — this is a hard rule across every service, not just pricing_service.

## commission_ledger_entries (payments_service)

| Column | Type | Description |
|---|---|---|
| `commission_rate` | numeric(5,4) | The rate actually applied to this specific ride (e.g., `0.2000` = 20%), captured at calculation time — not a foreign-key lookup to a currently-configured rate, so historical entries remain accurate even if a union's rate later changes (BR-10, guardrail against retroactive rate drift). |
| `entry_type` | text | `commission` for the standard per-ride deduction; `adjustment` for dispute-resolution corrections (see [03_Requirements/UseCases.md](../03_Requirements/UseCases.md) UC-6). |
| `created_at` | timestamptz | No `updated_at` — this table is append-only by design (see [AuditTables.md](AuditTables.md)); corrections are new rows, never edits. |

## cash_receivables (payments_service)

| Column | Type | Description |
|---|---|---|
| `amount_owed` | numeric(10,2) | Commission amount owed to Zaroorat from a cash-collected ride (BR-7), not yet reconciled against a payout. |
| `status` | text | `outstanding` until netted in a `payout_runs` cycle, then `settled`. Drives ES-11 manual-review flagging when outstanding amounts exceed a driver's earned balance. |

## sos_events (safety_service)

| Column | Type | Description |
|---|---|---|
| `client_triggered_at` | timestamptz | The timestamp recorded on-device at the moment SOS was pressed — may significantly predate `received_at` if the device was offline (ES-13). This is the timestamp Ops should treat as authoritative for incident timelines, not `received_at`. |
| `received_at` | timestamptz | When the server actually received the (possibly delayed) event. |
| `acknowledged_at` | timestamptz, nullable | When an Ops admin acknowledged the alert — the gap between `received_at` and `acknowledged_at` is the metric tracked against the 60-second NFR-7 target. |

## driver_documents (driver_service)

| Column | Type | Description |
|---|---|---|
| `document_type` | text | One of: `license`, `vehicle_registration`, `photo`, `background_check`, `insurance`. |
| `expiry_date` | date, nullable | Set for `vehicle_registration` and `insurance` document types (BR-67, BR-68). A scheduled job forces the driver offline when this date passes without a renewed document — see [09_Backend/BackgroundJobs.md](../09_Backend/BackgroundJobs.md). |

## driver_accounts (driver_service)

| Column | Type | Description |
|---|---|---|
| `status` | verification_status enum | `pending` → `verified`/`rejected` → `active` → `deactivated`. A driver cannot accept rides (enforced in ride_service via a synchronous eligibility check) unless status is exactly `active` (BR-11). |

## union_agreements (partner_service)

| Column | Type | Description |
|---|---|---|
| `fare_floor_authorized` | boolean | The actual gate checked by pricing_service before allowing a fare floor to be configured for the union's zone (BR-9). This is the single most commercially sensitive boolean in the schema — changing it outside the signed-agreement workflow in [01_Business/BusinessWorkflow.md](../01_Business/BusinessWorkflow.md) would violate BR-9. |
| `commission_rate` | numeric(5,4) | Negotiated per-union rate; read by payments_service at commission-calculation time and copied into `commission_ledger_entries.commission_rate` (not referenced live) for historical accuracy. |

## Standard Columns (Every Table)

| Column | Type | Description |
|---|---|---|
| `id` | uuid | Primary key, generated via `gen_random_uuid()` or client-supplied for idempotent creates. |
| `created_at` | timestamptz | UTC, set on insert, never updated. |
| `updated_at` | timestamptz | UTC, set on insert, updated on every mutation. Omitted from append-only tables (see [AuditTables.md](AuditTables.md)). |
