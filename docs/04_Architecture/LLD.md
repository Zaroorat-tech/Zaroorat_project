# Low-Level Design (LLD)

> Status: Reviewed — 2026-07-02

Detailed per-service design, one level below [HLD.md](HLD.md). Each service section covers its core entities, key endpoints, and internal logic notes. Full API contracts belong in [06_APIs](../06_APIs/); this document focuses on internal design decisions those contracts depend on.

## identity-service

**Core entities:** `User`, `Session`, `OtpRequest`

**Key logic:**
- OTP request creates an `OtpRequest` with a hashed code (never stored plaintext), an expiry (BR-77, default 5 minutes), and a max-attempt counter (BR-78, default 5).
- OTP verify checks `attempt_count < max_attempts` and `expires_at` before comparing the hash; exceeding max attempts requires a fresh OTP request rather than extending the attempt window on the same code (BR-78).
- OTP resend is rate-limited per phone number at the API Gateway (BR-79), not in service business logic, to keep abuse protection consistent across all rate-limited endpoints.
- Refresh-token rotation and session invalidation per [07_Security/JWT.md](../07_Security/JWT.md), [07_Security/RefreshTokens.md](../07_Security/RefreshTokens.md).

**Key endpoints:** `POST /auth/otp/request`, `POST /auth/otp/verify`, `POST /auth/token/refresh`, `POST /auth/logout` — full spec in [06_APIs/Authentication.md](../06_APIs/Authentication.md).

## ride-service

**Core entities:** `Ride` (aggregate root per [DDD.md](DDD.md)), `RideStateTransition` (audit log, supports FR-15/BR-14)

**Key logic:**
- Ride state machine strictly enforces the BR-56 lifecycle — `Requested → Searching → Driver Assigned → Driver Accepted → Driver Arriving → Driver Arrived → Started → In Progress → Completed → Payment Completed → Closed` — with `Cancelled` reachable as a terminal state from most non-terminal states; no skipped transitions (BR-57, FR-13). Every cancellation records a `cancellation_reason` (BR-88: `rider` | `driver` | `no_driver_found` | `timeout` | `payment_failed`).
- Matching is delegated to an internal dispatch worker that queries driver-service for eligible, verified, online drivers within a radius, expanding radius on timeout (FR-9, FR-12).
- Idempotency key required on ride creation requests to prevent duplicate rides from retried mobile requests over flaky connections (supports NFR-6).
- Emits `RideRequested`, `DriverAccepted`, `DriverArrived`, `RideStarted`, `RideCompleted`, `RideCancelled` events (see [EventArchitecture.md](EventArchitecture.md)) — not every BR-56 state has a dedicated domain event; `Searching`, `Driver Assigned` (offer-pending), `In Progress`, `Payment Completed`, and `Closed` are recorded in `RideStateTransition` but don't currently need a cross-service side effect, per the event/sync rule of thumb in EventArchitecture.md.

**Key endpoints:** `POST /rides`, `POST /rides/{id}/cancel`, `PATCH /rides/{id}/status` (driver-only), `GET /rides/{id}` — full spec in [06_APIs/RideAPI.md](../06_APIs/RideAPI.md).

## pricing-service

**Core entities:** `Fare` (immutable once attached to a confirmed ride), `ZoneRateConfig`, `FareFloor`, `FixedFareRoute`, `SeasonalAdjustmentRule`

**Key logic:**
- Fare calculation pipeline: base fare + distance rate + time rate → apply zone fare floor if configured (max of calculated, floor) → apply bounded seasonal/weekend adjustment (BR-2, BR-4).
- `FareFloor` write path checks partner-service for an active `UnionAgreement` before allowing a floor value to be set on a `ZoneRateConfig` (BR-9, enforced here even though the *authorization* concept lives in partner-service — see [DDD.md](DDD.md) context relationship note).
- `FixedFareRoute` lookups bypass the calculation pipeline entirely for tourist-corridor bookings (BR-5).
- Config reads are cache-first (Redis) given fare calculation's sub-500ms target (NFR-4); config writes invalidate cache synchronously.

**Key endpoints:** `POST /fares/estimate`, `GET /zones/{id}/config`, `PUT /zones/{id}/config` (admin-gateway only) — full spec in [06_APIs](../06_APIs/).

## payments-service

**Core entities:** `Payment`, `CommissionLedgerEntry`, `CashReceivable`, `PayoutRun`

**Key logic:**
- On `RideCompleted` event, computes commission using terms fetched from partner-service (union rate) or a default independent-driver rate (FR-22, per [01_Business/CommissionModel.md](../01_Business/CommissionModel.md)).
- Cash-paid rides create a `CashReceivable` entry rather than an immediate ledger settlement (BR-7, BR-8).
- Payout run nets `CashReceivable` against accumulated digital earnings before disbursement; flags accounts where receivable exceeds balance for manual review (ES-11) instead of allowing a negative payout silently.
- All ledger mutations are append-only (no destructive updates) to preserve a reconciliation-safe audit trail.

**Key endpoints:** `POST /payments/confirm`, `GET /drivers/{id}/earnings`, `POST /payouts/run` (internal/admin-gateway only) — full spec in [06_APIs/PaymentAPI.md](../06_APIs/PaymentAPI.md), [WalletAPI.md](../06_APIs/WalletAPI.md).

## driver-service

**Core entities:** `DriverAccount`, `DriverDocument`, `VerificationStatus`

**Key logic:**
- `DriverAccount.status` transitions `Pending → Verified | Rejected → Active` only through an explicit admin action (BR-11, FR-26); no self-service activation.
- A scheduled job checks `driver_documents.expiry_date` for `vehicle_registration` and `insurance` document types and forces `is_available = false` on expiry (BR-67, BR-68) — see [09_Backend/BackgroundJobs.md](../09_Backend/BackgroundJobs.md).
- Exposes an internal eligibility-check endpoint (`is_eligible(driver_id)`) consumed by ride-service's dispatch worker — this is the only cross-service dependency ride-service has on driver-service.

**Key endpoints:** `POST /drivers/register`, `POST /drivers/{id}/documents`, `PATCH /drivers/{id}/verification` (admin-gateway only) — full spec in [06_APIs/DriverAPI.md](../06_APIs/DriverAPI.md).

## partner-service

**Core entities:** `UnionProfile`, `UnionAgreement`, `DriverUnionAttribution`

**Key logic:**
- `UnionAgreement` records commission-split terms and whether a fare floor is authorized for a given zone (BR-9 authorization source of truth).
- `DriverUnionAttribution` links a `DriverAccount` (driver-service) to a `UnionProfile` by ID reference only — no foreign key across service databases (Microservices.md data-ownership rule); consistency maintained via event consumption of `DriverVerified`.

**Key endpoints:** `POST /unions`, `POST /unions/{id}/agreements`, `GET /unions/{id}/drivers` — full spec in [06_APIs](../06_APIs/).

## safety-service

**Core entities:** `SOSEvent`, `TripShareSession`, `Rating`

**Key logic:**
- `SOSEvent` creation is designed for offline queuing client-side (FR-32); server accepts events with a client-generated timestamp + idempotency key so a delayed-delivery SOS still records accurate trigger time.
- `TripShareSession` generates a shareable, time-limited link; falls back to SMS delivery via notification-service if the recipient link fails to load (ES-14).

**Key endpoints:** `POST /sos`, `POST /trips/{id}/share`, `POST /rides/{id}/rating` — full spec in [06_APIs](../06_APIs/).

## notification-service

**Core entities:** `NotificationRequest`, `DeliveryAttempt`

**Key logic:**
- Push-first, SMS-fallback: attempts push delivery, falls back to SMS if delivery is not confirmed within a short window, particularly relevant in hill-station zones (NFR-18).
- Subscribes to domain events from all other services rather than being called synchronously — keeps notification failures from ever blocking a core flow (e.g., ride booking must succeed even if a push notification fails to send).

**Key endpoints:** Internal event-consumer only; no direct public API — full spec in [06_APIs/NotificationAPI.md](../06_APIs/NotificationAPI.md).

## geography-service *(added 2026-07-03)*

**Core entities:** `Zone` (aggregate, PostGIS boundary), `GeofencedRoute`

**Key logic:**
- **Zone resolution is the hot synchronous call:** ride-service resolves pickup/dropoff coordinates to a `zone_id` via `ST_Contains(zone.boundary, point)` before a fare can be quoted (BR-72/BR-73 also reject a pickup outside any supported zone). This is on the booking latency path (NFR-1), so resolved zone boundaries are cached in Redis (low churn — zone geometry changes rarely) with synchronous invalidation on an admin zone edit, mirroring pricing-service's config-cache pattern.
- Zone boundaries are **versioned** (BR-75) — a boundary edit creates a new version rather than mutating in place, so a historical ride's `zone_id` remains interpretable. Boundaries are never shipped to clients (BR-75); clients always resolve server-side.
- Geofenced tourist routes (BR-76) are matched by testing pickup/dropoff against `origin_geofence`/`destination_geofence` polygons, not string labels — pricing-service's `fixed_fare_routes` references the matched `geofenced_route_id` for the fare amount (DDD split: geometry here, price there).
- Emits `ZoneUpdated` (consumed by pricing-service to invalidate dependent config caches).

**Key endpoints:** `GET /geo/resolve-zone?lat&lng` (internal, ride-service), `GET /geo/match-route?...` (internal), `GET /zones/{id}`, `PUT /zones/{id}` (admin-gateway only) — writes go through the maker-checker path for boundary changes given their pricing blast radius.

## location-service *(added 2026-07-03)*

**Core entities:** `DriverLastLocation` (durable last-known); the authoritative *hot* store is **Redis GEO**, not Postgres.

**Key logic:**
- **Ingest is the highest-write-volume path in the whole platform** (see [CapacityModel.md](CapacityModel.md) — it scales with *online drivers*, not rides). Driver apps `POST /drivers/{id}/location` at BR-64 cadence (2–5s); requests are accepted with minimal validation and written to Redis GEO (`GEOADD drivers:zone:{zone_id}`) plus an upsert of `driver_last_locations`. Ambient pings are **not** retained as history (privacy + volume — see [../07_Security/DataGovernance.md](../07_Security/DataGovernance.md) §7); only the last value is kept.
- **Nearest-driver query** for dispatch (`GET /internal/drivers/nearest`) runs `GEOSEARCH ... BYRADIUS ... ASC` filtered against the online set, returning ranked candidates to ride-service's dispatch worker (BR-19). This is internal-only — never client-reachable.
- **Staleness → auto-offline (BR-65):** a sweeper marks a driver offline (and fires the availability change) when `updated_at` lapses beyond the configured threshold, covering the hill-station connectivity-drop case.
- **Degradation:** if Redis is unavailable, ingest still upserts the durable table and dispatch falls back to a PostGIS `ST_DWithin` query on `driver_last_locations` — slower, but booking/matching does not fail (NFR-6). The GiST index backs this fallback ([../05_Database/IndexStrategy.md](../05_Database/IndexStrategy.md)).
- Location is only ever ingested for a driver whose availability is `online`; a driver going offline (or auto-offline) is removed from the zone GEO set immediately so dispatch never offers to a vanished driver.

**Key endpoints:** `POST /drivers/{id}/location` (driver-only, high-frequency), `GET /internal/drivers/nearest` (internal, ride-service). No admin write surface.

## support-service *(added 2026-07-03)*

**Core entities:** `SupportTicket`, `TicketEvent`, `Dispute`

**Key logic:**
- **Ticket state machine (BR-52):** `Open → In Progress → Awaiting User → Resolved → Closed`; no ticket closes without passing through `Resolved`. Every state change and reassignment writes a `TicketEvent` (BR-55 — nothing is silent); a ticket has exactly one `owner_admin_id` at a time.
- **Priority, not arrival, drives the queue (BR-54):** `sla_due_at` is computed at creation from priority (BR-32 first-response SLA); an escalation job ([../09_Backend/BackgroundJobs.md](../09_Backend/BackgroundJobs.md)) advances unresolved tickets past their SLA up the matrix (BR-53). **Safety-flagged tickets bypass the queue entirely (BR-33)** and are routed for immediate review.
- **Disputes → money (BR-31):** a `Dispute` may only reach `resolved` with a resolution; a fare adjustment is applied by writing a `commission_ledger_entries` row (`entry_type='adjustment'`) in payments-service, and a rider refund by creating a `refunds` row — support-service holds the `adjustment_ledger_entry_id`/`refund_id` back-references (cross-service by UUID, no FK). A refund cannot exist without a resolved dispute or confirmed platform error (BR-31).
- Consumes `RideCompleted`/`SOSTriggered` for ticket/dispute context (read model), and emits `DisputeResolved` (consumed by admin-gateway analytics). Dispute-resolution actions are RBAC-gated to the Ops/Dispute Agent role and logged ([../07_Security/AuditLogs.md](../07_Security/AuditLogs.md)).

**Key endpoints:** `POST /support/tickets`, `PATCH /support/tickets/{id}` (owner/reassign/status), `GET /support/tickets/{id}`, `POST /support/disputes/{id}/resolve` (admin-gateway only) — surfaced to the console via [../06_APIs/AdminAPI.md](../06_APIs/AdminAPI.md) `/admin/disputes`.

## admin-gateway

**Core entities:** Owns only `approval_requests` (maker-checker, BR-122) and `admin_audit_log` (BR-120) — see [05_Database/Schema.md](../05_Database/Schema.md) `admin_service`. These two cross-cutting controls need a home *above* any single domain service, so admin-gateway owns them; it still owns **no domain data** and aggregates read models from all other services for everything else.

**Key logic:**
- Builds cross-context views (live ride map, KPI dashboards) by querying each service's read API, not by reading other services' databases directly (Microservices.md data-ownership rule).
- Enforces RBAC per admin role (see [07_Security/RBAC.md](../07_Security/RBAC.md)) before proxying any write action to the owning service.

**Key endpoints:** Full spec in [06_APIs/AdminAPI.md](../06_APIs/AdminAPI.md).

## Cross-Service Design Rules

1. No service queries another service's database directly — always via API or consumed event.
2. All money-affecting writes (payments-service, pricing-service fare-floor changes) must be idempotent and auditable.
3. Every service degrades independently — a notification-service outage must never block ride-service's core booking flow (see HLD.md connectivity resilience principles).
