# Schema

> Status: Reviewed — 2026-07-02 · **Revised 2026-07-03** (Architecture Review Board remediation — added spatial, dispatch, vehicle, refund, support, outbox, and account-security tables to close the traceability gaps in [../01_Business/RuleTraceabilityMatrix.md](../01_Business/RuleTraceabilityMatrix.md))

Table-level schema definitions, one section per service, following [NamingConvention.md](NamingConvention.md). Derived directly from the entities in [04_Architecture/DDD.md](../04_Architecture/DDD.md) and [LLD.md](../04_Architecture/LLD.md). Visual ERD in [ERDiagram.md](ERDiagram.md); full column-level descriptions in [DataDictionary.md](DataDictionary.md).

**Deployment note:** one Postgres schema per service on a shared RDS instance at Phase 1 scale (cost-efficient); each service's schema is logically isolated and can be split to its own database instance later without application changes, since no service ever queries across schemas directly (see [04_Architecture/Microservices.md](../04_Architecture/Microservices.md) data-ownership rule).

**Spatial note (added 2026-07-03):** `geography`/`geometry` columns below require the **PostGIS** extension on the owning schemas (`geography_service`, `location_service`, `ride_service`). This is the single most important addition from the review — the platform previously referenced `zone_id` and driver location everywhere but modelled neither. See [../01_Business/RuleTraceabilityMatrix.md](../01_Business/RuleTraceabilityMatrix.md) decision principle #1.

---

## identity_service

```sql
users (
  id, phone_number_ciphertext, phone_number_hmac,  -- see PII note below
  name NULL, role, status,  -- status: active | suspended | deactivated
  failed_login_count DEFAULT 0, locked_until NULL,  -- BR-110 lockout
  created_at, updated_at
)
sessions (
  id, user_id, token_family_id, refresh_token_hash,   -- token_family_id: reuse-detection lineage (RefreshTokens.md)
  device_id NULL, device_fingerprint NULL,  -- BR-44/BR-108
  expires_at, revoked_at NULL, created_at
)
otp_requests (
  id, phone_number_hmac, otp_code_hash, purpose,  -- purpose: login | trip_start (BR-80)
  attempt_count, max_attempts, expires_at, verified_at NULL, created_at
)
emergency_contacts (          -- NEW (BR-97, trip-share): SOS fan-out targets were referenced but never stored
  id, user_id, name, phone_number_ciphertext, relationship NULL, created_at
)
account_status_changes (      -- NEW (BR-28, BR-113): every suspend/deactivate/reactivate with reason
  id, user_id, from_status, to_status, reason_code, actor_admin_id NULL, created_at
)
data_subject_requests (       -- NEW (BR-112, BR-114, BR-118): DPDP deletion/export tracking
  id, user_id, request_type,  -- deletion | export
  status,                      -- received | on_hold | completed | rejected
  legal_hold BOOLEAN DEFAULT false, requested_at, completed_at NULL
)
```

**PII note (revised):** `phone_number` is stored as **`phone_number_ciphertext`** (AES-256, per [07_Security/Encryption.md](../07_Security/Encryption.md)) plus a keyed **`phone_number_hmac`** blind index that carries the UNIQUE constraint and backs login/lookup. This resolves the review finding that a unique index cannot sit on a randomized-IV encrypted column (H-1). `emergency_contacts.phone_number` is likewise ciphertext. `otp_requests` and `sessions` reference the hmac, never plaintext. `otp_code_hash` is never stored plaintext (BR-77/BR-78).

**BR-80 trip-start OTP:** `otp_requests.purpose='trip_start'` links a verification challenge to a ride start in zones where the gate is enabled; ride-service will not transition a ride to `started` without a matching verified row.

---

## geography_service  *(NEW — realises the DDD "Geography & Zones" bounded context that had no schema)*

```sql
zones (
  id, name, zone_type,          -- urban | tourist_corridor
  boundary geography(POLYGON,4326) NOT NULL,   -- BR-72/BR-73/BR-75 point-in-polygon service-area checks
  parent_zone_id NULL, version INT NOT NULL, active BOOLEAN,
  created_at, updated_at
)
geofenced_routes (              -- BR-76: tourist corridors matched by geofence, not string labels
  id, zone_id, origin_label, destination_label,
  origin_geofence geography(POLYGON,4326), destination_geofence geography(POLYGON,4326),
  active, created_at, updated_at
)
```

`zones` is versioned (BR-75 "admin-configured, versioned; never hardcoded in clients"). Every `zone_id` UUID referenced across other services now resolves to a real, spatial entity. `fixed_fare_routes` (pricing) references `geofenced_routes.id` for the geometry while owning only the fare *amount* — preserving the DDD split (Geography owns geometry, Pricing owns rates).

---

## ride_service

```sql
rides (
  id, rider_id, driver_id NULL, vehicle_id NULL,   -- vehicle_id NEW (BR-69 category match, BR-70)
  ride_type, pickup_location geography(POINT,4326), dropoff_location geography(POINT,4326),
  zone_id, fare_id NULL, fixed_fare_route_id NULL,
  status,  -- ride_status enum (BR-56)
  trip_start_otp_verified BOOLEAN DEFAULT false,   -- NEW (BR-80)
  cancellation_reason NULL,  -- BR-88
  requested_at, driver_accepted_at, started_at, completed_at, cancelled_at,
  idempotency_key, created_at, updated_at
)
ride_state_transitions (
  id, ride_id, from_status, to_status, actor_id, actor_type, created_at
)
ride_offers (                   -- NEW (BR-16/BR-19/BR-20): dispatch offer + accept-race control
  id, ride_id, driver_id, sequence_no,
  status,                       -- offered | accepted | rejected | expired
  offered_at, expires_at, responded_at NULL, created_at
)
ride_cancellations (            -- NEW (BR-17/BR-18/BR-83/BR-84): fee/no-show modelling
  id, ride_id, initiated_by,    -- rider | driver | system
  reason_code, within_grace_window BOOLEAN,
  fee_amount NUMERIC(10,2) DEFAULT 0, no_show BOOLEAN DEFAULT false,
  waiver_reason NULL, created_at
)
ride_gps_traces (               -- NEW (BR-29/BR-47): route trace for fare-consistency + fraud checks
  id, ride_id, recorded_at, location geography(POINT,4326), accuracy_m NULL
)  -- time-partitioned; see PartitionStrategy.md
outbox (                        -- NEW: transactional outbox (see EventArchitecture.md)
  id, aggregate_type, aggregate_id, event_type, payload JSONB,
  occurred_at, published_at NULL
)
```

**Dispatch concurrency (BR-19/BR-20, review finding C-3):** an offer is written to `ride_offers` with `status='offered'` and an `expires_at` (BR-16 default 15s). A driver's accept is guarded by a Redis `SET NX` lock on `driver:{id}:offer` plus a conditional UPDATE (`... WHERE status='offered'`), so only one accept wins the race (returns `ZRT-2001` otherwise). Timeout/decline flips to `expired`/`rejected` and the Match Timeout job issues the next `sequence_no`. `driver_id` on `rides` is set only on a won accept.

**Concurrency invariants (BR-60/BR-62):** partial unique indexes enforce *one active ride per rider and per driver* — see [IndexStrategy.md](IndexStrategy.md).

---

## location_service  *(NEW — ingests and serves the driver-location hot path the whole system assumed but never defined)*

```sql
driver_last_locations (         -- authoritative last-known; hot copy lives in Redis GEO
  driver_id PRIMARY KEY, location geography(POINT,4326), zone_id NULL,
  is_available BOOLEAN, updated_at
)
```

**Design (review finding C-1):** online driver apps `POST /drivers/{id}/location` at BR-64 cadence (2–5s). The write path updates **Redis GEO** (`GEOADD drivers:zone:{zone_id}`) as the dispatch hot store and upserts `driver_last_locations` as the durable last-known. Dispatch queries `GEOSEARCH ... BYRADIUS` (BR-19). A sweeper marks drivers stale/offline when `updated_at` lapses (BR-65). High-frequency historical pings are **not** kept here — the per-ride audit trace lives in `ride_service.ride_gps_traces`; ambient pings are ephemeral in Redis by design.

---

## pricing_service

```sql
zone_rate_configs (
  id, zone_id, ride_type, base_fare, distance_rate, time_rate,
  fare_floor NULL, seasonal_adjustment_max_pct, weekend_adjustment_max_pct,
  created_at, updated_at
)
fixed_fare_routes (
  id, zone_id, geofenced_route_id, ride_type, fixed_fare_amount,   -- geofenced_route_id NEW (BR-76)
  active, created_at, updated_at
)
fares (
  id, ride_id, calculated_amount, floor_applied, seasonal_adjustment_applied,
  weekend_adjustment_applied, final_amount, created_at
)
```

`fares.final_amount` is immutable once written (BR-3) — DB trigger disallows UPDATE. **Scope decision (BR-90–BR-93):** signal-based dynamic pricing (traffic/weather/event/holiday) is **deferred to Phase 2**; V1 ships only bounded seasonal + weekend adjustment, which these columns already model. The P2 `applied_signals JSONB` audit column (BR-91) is intentionally not added yet. See [RuleTraceabilityMatrix.md](../01_Business/RuleTraceabilityMatrix.md) and [../01_Business/PricingModel.md](../01_Business/PricingModel.md).

---

## payments_service

```sql
payments (
  id, ride_id UNIQUE, method NULL,  -- method 'cash'|'upi', NULL until capture (added 2026-07-07): the row is opened at RideCompleted before the driver confirms cash/UPI. ride_id UNIQUE = one payment per ride — the idempotency anchor for the RideCompleted consumer
  amount, status,  -- 'pending' | 'captured' | 'cash_confirmed' | 'failed'
  gateway_reference NULL, created_at, updated_at
)
payment_events (                -- NEW: idempotent, ordered ingestion of async UPI gateway webhooks (H-3, M-15)
  id, payment_id NULL, gateway_reference, event_type, raw_payload JSONB,
  signature_verified BOOLEAN, gateway_event_id,   -- UNIQUE: dedupes at-least-once webhook redelivery
  received_at
)
refunds (                       -- NEW (BR-31/BR-49): refunds had rules + an admin API but no entity
  id, ride_id, payment_id, dispute_id NULL, amount NUMERIC(10,2),
  reason_code, status,          -- pending | processed | failed
  destination,                  -- original_method | cash_adjustment (BR-49)
  gateway_reference NULL, created_by_admin_id, created_at, processed_at NULL
)
commission_ledger_entries (
  id, ride_id, driver_id, union_id NULL, fare_amount, commission_rate,
  commission_amount, entry_type,  -- 'commission' | 'adjustment'
  created_at  -- append-only
)
cash_receivables (
  id, driver_id, ride_id, amount_owed, status,  -- 'outstanding' | 'settled'
  settled_in_payout_run_id NULL, created_at, updated_at
)
payout_runs (
  id, driver_id, period_start, period_end, gross_earnings, receivable_deducted,
  net_payout, status, processed_at, created_at
)
outbox ( ... )                  -- NEW: same shape as ride_service.outbox
```

**Webhook idempotency (M-15):** `payment_events.gateway_event_id` is UNIQUE — a redelivered or out-of-order UPI callback is recorded once and applied to `payments.status` only via a monotonic state guard (a `failed`→`captured` flip is allowed; `captured`→`pending` is rejected). `signature_verified` must be true before any state effect.

**Payment lifecycle & idempotency (added 2026-07-07):** a `payments` row is opened when `payments-service` consumes `RideCompleted` (status `pending`, `method` NULL, `amount` = the ride's final fare) — `method` is set later when the driver confirms cash/UPI ([06_APIs/DriverAPI.md](../06_APIs/DriverAPI.md) `POST .../payment-method`). `ride_id` is UNIQUE so a redelivered `RideCompleted` never creates a second payment (`INSERT … ON CONFLICT (ride_id) DO NOTHING`), making the consumer idempotent — see [specs/payments-commission/T-1.build.md](../specs/payments-commission/T-1.build.md).

---

## driver_service

```sql
driver_accounts (
  id, phone_number_hmac, license_number, license_expiry NULL,   -- vehicle cols REMOVED → vehicles
  status,  -- verification_status enum: pending, verified, rejected, active, deactivated
  verified_by_admin_id NULL, verified_at NULL, created_at, updated_at
)
vehicles (                      -- NEW (BR-67–BR-71): vehicle promoted to a first-class entity
  id, driver_id, ride_type, registration_number,
  model NULL, color NULL, capacity NULL,
  registration_expiry, insurance_expiry,          -- BR-67/BR-68 expiry jobs key off THESE now
  verification_status,          -- pending | verified | rejected
  active_session_id NULL,       -- BR-70 one online driver session per vehicle at a time
  active BOOLEAN, created_at, updated_at
)
driver_documents (
  id, driver_id, vehicle_id NULL,   -- vehicle_id NEW: RC/insurance docs bind to a vehicle, not the driver
  document_type,  -- 'license' | 'vehicle_registration' | 'photo' | 'background_check' | 'insurance'
  file_reference, review_status, rejection_reason NULL, expiry_date NULL, uploaded_at
)
driver_rating_summary (         -- NEW (BR-27): rolling average was displayed (rating 4.8) but never computed/stored
  driver_id PRIMARY KEY, avg_score NUMERIC(3,2), ratings_count INT,
  below_threshold_flagged BOOLEAN DEFAULT false, updated_at
)
driver_reliability (            -- NEW (BR-89): driver cancellation-rate tracking for review flagging
  driver_id PRIMARY KEY, completed_count INT, driver_cancelled_count INT,
  cancel_rate NUMERIC(5,4), review_flagged BOOLEAN DEFAULT false, updated_at
)
outbox ( ... )
```

**Why vehicle is now its own entity (BR-67–BR-71, review finding H-6):** the rules treat a vehicle as having its own lifecycle (verification gate, per-vehicle insurance/RC expiry, one-session-per-vehicle, category match). Folding it into `driver_accounts` hard-capped a driver to one immutable vehicle and coupled insurance to the person, not the car. `driver_rating_summary` is a read model updated on the `RatingSubmitted` event from safety-service (needed on the dispatch/display hot path — recomputing an average per fetch does not scale, review finding M-2).

---

## partner_service

```sql
union_profiles (id, name, territory_zone_id, contact_info, created_at, updated_at)
union_agreements (
  id, union_id, status,  -- 'pilot' | 'formal' | 'terminated'
  commission_rate, fare_floor_authorized, fare_floor_amount NULL,
  dispatch_priority_rule NULL,   -- BR-21 (P2): rotation/priority policy, nullable until P2
  signed_at, terminated_at NULL, created_at, updated_at
)
driver_union_attributions (id, driver_id, union_id, attributed_at, created_at)
outbox ( ... )
```

---

## safety_service

```sql
sos_events (
  id, ride_id, triggered_by,  -- 'rider' | 'driver'
  client_triggered_at, received_at, acknowledged_at NULL, acknowledged_by_admin_id NULL,
  created_at
)
trip_share_sessions (id, ride_id, share_token, recipient_contact NULL, expires_at, created_at)
ratings (
  id, ride_id, rated_by, rated_entity_type, score, comment NULL, created_at
  -- UNIQUE(ride_id, rated_by): BR-40 one rating per trip per side
)
outbox ( ... )
```

`ratings` publishes `RatingSubmitted`; driver-service consumes it to maintain `driver_rating_summary` (BR-27). `UNIQUE(ride_id, rated_by)` enforces BR-40.

---

## support_service  *(NEW — BR-32/BR-33/BR-52–BR-55 support+SLA and the disputes entity the AdminAPI already assumed)*

```sql
support_tickets (
  id, raised_by_user_id, ride_id NULL, category,
  priority,            -- safety | high | normal | low (BR-54)
  status,              -- open | in_progress | awaiting_user | resolved | closed (BR-52)
  owner_admin_id NULL, -- BR-55 exactly one owner
  sla_due_at,          -- BR-32/BR-53 escalation key
  created_at, updated_at
)
ticket_events (        -- BR-55 reassignment/status changes logged, never silent
  id, ticket_id, event_type, actor_id, notes NULL, created_at
)
disputes (             -- BR-31: had GET/POST /admin/disputes but no table
  id, ride_id, raised_by, dispute_type, status,   -- open | investigating | resolved | rejected
  resolution NULL, adjustment_ledger_entry_id NULL,  -- links payments_service commission 'adjustment'
  refund_id NULL, resolved_by_admin_id NULL, created_at, resolved_at NULL
)
```

`disputes.status='resolved'` is the precondition BR-31 requires before a `refunds` row may be created; `adjustment_ledger_entry_id`/`refund_id` are the audit link back into payments-service (cross-service by UUID, no FK).

---

## notification_service

```sql
device_tokens (                 -- NEW: FCM delivery was impossible with no token store (M-1)
  id, user_id, token, platform,  -- android | ios
  active BOOLEAN, last_seen_at, created_at
  -- UNIQUE(token)
)
notification_preferences (      -- NEW (BR-99): backs GET/PATCH /notifications/preferences
  user_id PRIMARY KEY, push_enabled BOOLEAN, sms_fallback_enabled BOOLEAN, updated_at
)
notification_requests (id, recipient_id, channel_attempted, event_type, payload, created_at)
delivery_attempts (id, notification_request_id, channel, status, attempted_at)
```

`notification_preferences.sms_fallback_enabled` governs only non-critical SMS — safety/operational SMS is not opt-out-able (BR-99).

---

## admin_service  *(NEW small store — maker-checker + admin audit)*

> **Decision:** [LLD.md](../04_Architecture/LLD.md) states admin-gateway "owns no data." That holds for domain data, but **maker-checker (BR-122) and the admin audit log (BR-120) need a durable home that is not any single domain service** (the whole point of two-person control is that it sits above the service applying the change). admin-gateway therefore gets a minimal owned store for these two cross-cutting concerns only. LLD is updated to reflect this.

```sql
approval_requests (             -- BR-122 two-person approval for fare-floor / commission / manual payout
  id, domain, target_ref, change_type, payload JSONB,
  requested_by_admin_id, checker_admin_id NULL,
  status,                       -- pending | approved | rejected | applied
  created_at, decided_at NULL, applied_at NULL
)
admin_audit_log (               -- BR-120: every money/status-affecting admin action, immutable
  id, admin_id, action, target_ref, before JSONB NULL, after JSONB NULL, created_at
)
```

A sensitive change (e.g., `PUT /admin/zones/{id}/fare-floor`) is written as a `pending` `approval_requests` row and is applied to the owning service **only** after a *different* admin approves it (`checker_admin_id <> requested_by_admin_id`, enforced in application logic + RBAC).

---

## fraud (capture in V1, scoring in P2)

```sql
fraud_flags (                   -- BR-29/BR-43–BR-47: V1 records flags; scoring engine is P2
  id, subject_type,             -- ride | driver | rider | device
  subject_ref, flag_type,       -- gps_fare_mismatch | duplicate_account | mock_location | ...
  severity, status,             -- open | reviewed | dismissed
  detail JSONB, created_at, reviewed_by_admin_id NULL, reviewed_at NULL
)
```

**Decision:** advanced detection (VPN/root/mock-location scoring) is P2, but the **flag store and device-fingerprint capture land in V1** (`sessions.device_fingerprint`), so BR-44 duplicate-account detection works at launch and P2 has history to score against. Owning service TBD in [Microservices.md](../04_Architecture/Microservices.md) (candidate: fold into safety-service for V1 rather than a 12th service).

---

## Deferred to Phase 2 (NOT modelled in V1 — explicit, not missing)

Per [RuleTraceabilityMatrix.md](../01_Business/RuleTraceabilityMatrix.md): `coupons`/`coupon_redemptions` (BR-24/25/30/50), `driver_incentives`/`incentive_rules` (BR-26/35–38), `pricing_signals`/`signal_multipliers` (BR-90–93), analytics warehouse (BR-123–126 warehouse). These are deliberately absent so scope is honest.

---

## Cross-Service Reference Pattern

Columns like `ride_service.rides.rider_id`, `payments_service.commission_ledger_entries.union_id`, `support_service.disputes.refund_id` store plain UUIDs referencing entities owned by other services — no cross-schema foreign key constraints exist (see [NamingConvention.md](NamingConvention.md)). Referential integrity across services is maintained at the application layer via event consumption plus the **transactional outbox** (see [04_Architecture/EventArchitecture.md](../04_Architecture/EventArchitecture.md)), not the database.
