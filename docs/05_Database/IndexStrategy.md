# Index Strategy

> Status: Reviewed — 2026-07-02

Indexing decisions driven by the latency targets in [03_Requirements/NonFunctionalRequirements.md](../03_Requirements/NonFunctionalRequirements.md) and the actual query patterns in [04_Architecture/LLD.md](../04_Architecture/LLD.md), not applied speculatively. Naming per [NamingConvention.md](NamingConvention.md).

## Principle

Index for the query patterns that are on a latency-sensitive path (booking, matching, fare calculation — NFR-1, NFR-3, NFR-4); avoid over-indexing low-traffic admin tables where write simplicity matters more than marginal read speed at MVP scale.

## Spatial indexes *(added 2026-07-03 — review finding: none existed)*

The platform's spatial queries (nearest-driver dispatch, pickup/dropoff zone resolution, corridor geofencing) had **no supporting index** — the largest performance gap in the original strategy. All `geography`/`geometry` columns use **GiST** indexes (PostGIS). The *hot* nearest-driver path runs against **Redis GEO**, not Postgres — the GiST index on `driver_last_locations` backs recovery/audit and cold queries, not the per-request dispatch hop.

| Index | Table | Rationale |
|---|---|---|
| `idx_zones_boundary` (GiST) | `geography_service.zones (boundary)` | Point-in-polygon for BR-72/BR-73 pickup/destination service-area checks |
| `idx_geofenced_routes_origin` / `_dest` (GiST) | `geography_service.geofenced_routes (origin_geofence)` / `(destination_geofence)` | BR-76 corridor matching |
| `idx_driver_last_locations_geo` (GiST) | `location_service.driver_last_locations (location)` | Cold/recovery spatial query; hot path is Redis GEO |
| `idx_rides_pickup` (GiST) | `ride_service.rides (pickup_location)` | Zone/analytics spatial queries |
| `idx_ride_gps_traces_ride_time` | `ride_service.ride_gps_traces (ride_id, recorded_at)` | BR-29 fare-consistency reconstruction |

## ride_service

| Index | Table | Rationale |
|---|---|---|
| `idx_rides_status_zone` | `rides (status, zone_id)` | Dispatch worker queries active/requested rides by zone (FR-9) |
| `idx_rides_rider_id_created_at` | `rides (rider_id, created_at DESC)` | Trip history lookups |
| `idx_rides_driver_id_status` | `rides (driver_id, status)` | Driver app "current ride" lookup |
| `idx_rides_idempotency_key` (unique) | `rides (idempotency_key)` | Enforces retry-safe booking (NFR-6, FR-39) |
| `idx_rides_one_active_rider` (unique, partial) | `rides (rider_id) WHERE status NOT IN (terminal states)` | BR-60 one active ride per rider |
| `idx_rides_one_active_driver` (unique, partial) | `rides (driver_id) WHERE driver_id IS NOT NULL AND status NOT IN (terminal states)` | BR-62 one active ride per driver |
| `idx_ride_offers_driver_status` | `ride_offers (driver_id, status)` | Dispatch accept-race guard, pending-offer lookup (BR-16/BR-20) |
| `idx_ride_offers_ride_seq` | `ride_offers (ride_id, sequence_no)` | Re-dispatch ordering |
| `idx_outbox_unpublished` (partial) | `outbox (occurred_at) WHERE published_at IS NULL` | Outbox relay scan — hot for every publisher |
| `idx_ride_state_transitions_ride_id` | `ride_state_transitions (ride_id, created_at)` | Audit trail reconstruction (BR-14) |

> The two partial unique indexes are how BR-60/BR-62 are *enforced* rather than merely checked in application code — the database rejects a second concurrent active ride even under a race.

## pricing_service

| Index | Table | Rationale |
|---|---|---|
| `idx_zone_rate_configs_zone_ride_type` (unique) | `zone_rate_configs (zone_id, ride_type)` | Direct lookup on the fare-calculation hot path (NFR-4, sub-500ms target); also cached in Redis per [04_Architecture/LLD.md](../04_Architecture/LLD.md) |
| `idx_fixed_fare_routes_zone_active` | `fixed_fare_routes (zone_id, active)` | Tourist-corridor route lookup (BR-5) |
| `idx_fares_ride_id` | `fares (ride_id)` | Dispute/audit lookup by ride |

## payments_service

| Index | Table | Rationale |
|---|---|---|
| `idx_commission_ledger_driver_id_created_at` | `commission_ledger_entries (driver_id, created_at)` | Driver earnings dashboard (FR-22) |
| `idx_cash_receivables_driver_status` | `cash_receivables (driver_id, status)` | Payout run needs fast lookup of outstanding receivables (BR-8) |
| `idx_payout_runs_driver_period` | `payout_runs (driver_id, period_start, period_end)` | Payout history queries |
| `idx_payments_ride_id` (unique) | `payments (ride_id)` | One payment per ride — idempotency anchor for the `RideCompleted` consumer (added 2026-07-07) |
| `idx_payment_events_gateway_event_id` (unique) | `payment_events (gateway_event_id)` | Webhook idempotency — dedupes at-least-once UPI redelivery (M-15) |
| `idx_refunds_ride_id` | `refunds (ride_id)` | Refund lookup / audit-trail assembly (BR-31/BR-49) |
| `idx_outbox_unpublished` (partial) | `outbox (occurred_at) WHERE published_at IS NULL` | Outbox relay scan |

## driver_service

| Index | Table | Rationale |
|---|---|---|
| `idx_driver_accounts_status` | `driver_accounts (status)` | Admin verification queue (FR-27) filters heavily by `pending` status |
| `idx_driver_accounts_phone_hmac` (unique) | `driver_accounts (phone_number_hmac)` | Login/lookup on the blind index (H-1) |
| `idx_vehicles_driver_id` | `vehicles (driver_id)` | Driver → vehicle(s) lookup |
| `idx_vehicles_expiry` | `vehicles (registration_expiry, insurance_expiry)` | Daily expiry job (BR-67/BR-68) scans upcoming lapses |

## support_service *(new)*

| Index | Table | Rationale |
|---|---|---|
| `idx_support_tickets_status_priority` | `support_tickets (status, priority)` | Ops queue ordered by priority not arrival (BR-54) |
| `idx_support_tickets_sla_due` (partial) | `support_tickets (sla_due_at) WHERE status NOT IN ('resolved','closed')` | Escalation sweep (BR-53) |
| `idx_disputes_ride_id` | `disputes (ride_id)` | Dispute-by-ride lookup, audit-trail join |

## notification_service *(new tables)*

| Index | Table | Rationale |
|---|---|---|
| `idx_device_tokens_user_active` | `device_tokens (user_id) WHERE active` (partial) | Fan-out to a user's live devices (M-1) |
| `idx_device_tokens_token` (unique) | `device_tokens (token)` | Dedupe/replace on re-register |

## partner_service

| Index | Table | Rationale |
|---|---|---|
| `idx_union_agreements_union_status` | `union_agreements (union_id, status)` | Fare-floor authorization check on the pricing-config write path (BR-9) — low write volume, but correctness-critical, so indexed for reliability of the synchronous check described in [04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md) ADR-006, not raw speed |
| `idx_driver_union_attributions_driver_id` (unique) | `driver_union_attributions (driver_id)` | One active attribution per driver |

## safety_service

| Index | Table | Rationale |
|---|---|---|
| `idx_sos_events_acknowledged_at` | `sos_events (acknowledged_at)` where `acknowledged_at IS NULL` (partial index) | Ops dashboard needs to surface unacknowledged SOS events instantly (NFR-7) |
| `idx_ratings_ride_id` | `ratings (ride_id)` | Trip detail view |

## What We Deliberately Don't Index at MVP

- Analytics/reporting queries (admin-gateway dashboards) are expected to run against read replicas or a future analytics store, not the primary transactional indexes — avoids bloating write-path tables with indexes that only serve infrequent dashboard queries.
- `notification_requests` / `delivery_attempts` — low query frequency, sequential scan acceptable at Phase 1-3 volume; revisit if notification-service query patterns change.

## Review Cadence

Index effectiveness should be reviewed against real query plans (`EXPLAIN ANALYZE`) once Phase 1 is live with real traffic — this strategy is informed by expected patterns, not measured production load, and should be revised at the Phase 1→2 gate alongside the NFR review noted in [NonFunctionalRequirements.md](../03_Requirements/NonFunctionalRequirements.md).
