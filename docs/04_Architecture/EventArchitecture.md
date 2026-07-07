# Event Architecture

> Status: Reviewed — 2026-07-02

Full domain event catalog and async communication patterns, expanding the summary in [DDD.md](DDD.md) and the service-level notes in [LLD.md](LLD.md).

## Why Event-Driven for Cross-Context Effects

Ride booking must succeed even if notifications, analytics, or safety-alert delivery are temporarily degraded — this directly serves the connectivity-resilience and reliability goals in [00_Project_Overview/Goals.md](../00_Project_Overview/Goals.md). Synchronous service-to-service calls for these side effects would make ride-service's availability dependent on every downstream consumer's availability, which is unacceptable for the core booking path (NFR-6).

**Rule of thumb:** if an action is *required* for the triggering flow to be considered complete (e.g., fare must be calculated before booking confirms), it's a synchronous call. If it's a *side effect* of something that already happened (e.g., send a notification because a ride completed), it's an event.

## Event Catalog

| Event | Published By | Consumed By | Purpose |
|---|---|---|---|
| `RideRequested` | ride-service | notification-service | Notify nearby drivers (in addition to direct dispatch) |
| `DriverAccepted` *(formerly `RideMatched`, renamed to match the BR-56 state name)* | ride-service | notification-service, safety-service | Notify rider/driver; enable trip-share session creation |
| `DriverArrived` | ride-service | notification-service | Notify rider "your driver has arrived" — distinct from acceptance so the rider isn't told twice at the wrong moment |
| `RideStarted` | ride-service | safety-service, admin-gateway (read model) | Enable live tracking/sharing; update live map |
| `RideCompleted` | ride-service | payments-service, notification-service, admin-gateway | Trigger commission calculation; send receipt notification; update analytics |
| `RideCancelled` | ride-service | notification-service, admin-gateway | Notify affected party (carries `cancellation_reason`, BR-88); update analytics |
| `FareCalculated` | pricing-service | ride-service (synchronous response, not async event) | *Note: this is actually synchronous — listed here only to clarify it is NOT an async event, despite the naming pattern* |
| `DriverVerified` | driver-service | partner-service, notification-service | Confirm union attribution eligibility; notify driver of activation |
| `DriverDeactivated` | driver-service | ride-service, partner-service | Remove from dispatch pool immediately; update union driver count. Also fired by the vehicle-document-expiry job (BR-67, BR-68), not only manual deactivation |
| `UnionAgreementSigned` | partner-service | pricing-service (enables fare-floor authorization), admin-gateway | Unlock fare-floor configuration for the union's zone(s) |
| `PaymentCaptured` | payments-service | admin-gateway | Update financial reporting |
| `PaymentFailed` | payments-service | notification-service, admin-gateway | Immediate push notification with failure reason and next steps (BR-96) |
| `CommissionCalculated` | payments-service | admin-gateway | Feed KPI dashboards ([01_Business/BRD.md](../01_Business/BRD.md) Section 14) |
| `PayoutProcessed` | payments-service | notification-service | Notify driver of payout |
| `SOSTriggered` | safety-service | notification-service, admin-gateway | Alert Ops immediately (NFR-7); surface on live map |
| `ZoneUpdated` *(added 2026-07-03)* | geography-service | pricing-service, admin-gateway | Invalidate zone-dependent config caches on a boundary/version change (BR-75) |
| `DisputeResolved` *(added 2026-07-03)* | support-service | admin-gateway | Feed dispute/adjustment KPIs; links to the ledger adjustment or refund (BR-31) |
| `DriverWentOffline` *(added 2026-07-03)* | location-service | ride-service | Remove a stale/unreachable driver from dispatch on missed-ping auto-offline (BR-65) |

**Not every BR-56 ride state has a dedicated event.** `Searching`, `Driver Assigned` (offer pending, pre-acceptance), `In Progress`, `Payment Completed`, and `Closed` are recorded in `ride_state_transitions` for audit purposes but don't currently trigger a cross-service side effect, per the synchronous-vs-event rule of thumb above — an event exists only where another service needs to react, not for every state transition.

## Atomic Publish — Transactional Outbox *(added 2026-07-03, review finding C-2)*

At-least-once delivery and idempotent consumers solve *duplicate* delivery — they do **not** solve *lost* delivery. If a service commits its state change and then crashes before publishing to the event bus, the event is lost forever. For a chain like `RideCompleted → commission calculation`, that is silent revenue loss under ordinary crash/deploy conditions, not just disasters. This is the classic dual-write problem, and it was previously unaddressed.

**Rule (now mandatory for every event-publishing service):** an event is written to an `outbox` table **in the same local database transaction as the state change that produced it**. A separate relay process then publishes unpublished outbox rows to the bus and marks them `published_at`. The state change and the intent-to-publish commit atomically, so an event can never be lost, only published late.

```
BEGIN;
  UPDATE rides SET status = 'completed' WHERE id = :ride_id;
  INSERT INTO outbox (aggregate_type, aggregate_id, event_type, payload, occurred_at)
         VALUES ('ride', :ride_id, 'RideCompleted', :payload, now());
COMMIT;
-- relay (poller or CDC) reads unpublished rows → publishes to Kafka → sets published_at
```

- The `outbox` table is defined per publishing service in [05_Database/Schema.md](../05_Database/Schema.md) (ride, payments, driver, partner, safety).
- The relay may be a lightweight poller at Phase 1 scale, upgradable to CDC (e.g., Debezium) without changing the write contract.
- The relay publishes **at-least-once** (it may re-publish an unacked row after a crash) — which is exactly why consumers must still be idempotent, below. Outbox + idempotent consumers together give effectively-once *effects*.

## Delivery Guarantees

- **At-least-once delivery** for all events; consumers must be idempotent (safe to process the same event twice) — critical for `SOSTriggered` and `PaymentCaptured` given offline-queued client submissions (FR-32, ES-13). Combined with the outbox above, this yields effectively-once side effects without distributed transactions.
- **Partition key = aggregate ID** (added 2026-07-03): ride events are partitioned by `ride_id`, driver events by `driver_id`, etc. This is what makes the per-aggregate ordering guarantee below actually hold on Kafka — it was previously asserted without stating the key.
- **Ordering is per-aggregate, not global** — events for a single Ride ID are ordered; events across different rides are not guaranteed ordered relative to each other. No consumer should assume cross-ride ordering.
- **Dead-letter handling:** events that fail consumption after retry are routed to a dead-letter queue and surfaced in admin-gateway for manual investigation, rather than silently dropped — especially important for `SOSTriggered` and payment events.

## SOS Event Special Handling

`SOSEvent` creation (client-side, see [LLD.md](LLD.md) safety-service) may arrive significantly delayed if triggered while fully offline (ES-13). The event carries the client-generated trigger timestamp, and `SOSTriggered` propagation to notification-service/admin-gateway is treated as highest-priority in the event bus (separate priority queue or topic) so a delayed SOS is never stuck behind routine analytics events.

## Event Schema Ownership

Each event's schema is owned by its publishing service and versioned independently (see [10_DevOps/GitStrategy.md](../10_DevOps/GitStrategy.md) for versioning conventions). Consumers must tolerate additive schema changes (new optional fields) without breaking — a basic form of schema evolution discipline, not a full schema registry at this scale.
