# Architecture Decision Records (ADR)

> Status: Reviewed — 2026-07-02

Log of significant architecture decisions: context, decision, consequences. Referenced throughout [HLD.md](HLD.md), [Microservices.md](Microservices.md), and [DeploymentArchitecture.md](DeploymentArchitecture.md). New ADRs are appended, never rewritten — if a decision changes, add a new ADR that supersedes the old one.

## ADR-001: Microservices Architecture, Coarse-Grained

**Status:** Accepted — service count and the Pricing+Geography collapse **partially superseded by ADR-007 (2026-07-03)**; **deployment topology superseded by ADR-010 (2026-07-07)** — the bounded contexts are retained as **modules of a single deployable** for the MVP, not separate services

**Context:** [DDD.md](DDD.md) identifies 10 bounded contexts. A pure "one service per context" split would mean 10 services for an MVP serving a single city; a monolith would be fastest to ship but couples Pricing (which changes on union-negotiation timescales) and Payments (highest audit/correctness stakes) to the deploy cadence of everything else.

**Decision:** 9 coarse-grained services (see [Microservices.md](Microservices.md)), collapsing some closely related contexts (e.g., Pricing + Geography & Zones) while keeping Payments, Pricing, and Union & Partner as clearly separate services given their distinct change cadence and risk profile.

**Consequences:** More operational complexity than a monolith at MVP scale (justified by the pricing/payments isolation need); less fine-grained independent scaling than a full per-context split (accepted trade-off — see ADR-003 for why we didn't go further).

## ADR-002: Event-Driven Communication for Side Effects

**Status:** Accepted

**Context:** Ride booking must remain available even if notification delivery, safety-session creation, or analytics ingestion are degraded — required by NFR-6 and the broader connectivity-resilience principle in [Vision.md](../00_Project_Overview/Vision.md).

**Decision:** Cross-context side effects (notifications, safety-session setup, analytics/read-model updates) are published as async domain events (see [EventArchitecture.md](EventArchitecture.md)); only effects required for the triggering flow to be considered complete (e.g., fare calculation before booking confirmation) use synchronous calls.

**Consequences:** Requires idempotent event consumers and at-least-once delivery handling; adds eventual-consistency windows for things like notification delivery (acceptable — a delayed push notification is a minor UX issue, a blocked booking is not).

## ADR-003: PostgreSQL as Default Datastore, No NoSQL at MVP

**Status:** Accepted

**Context:** Payments/Ledger correctness (BR-7, BR-8) and Ride state-machine integrity (no double-assignment, ES-16) both benefit strongly from relational integrity and transactional guarantees. No part of the MVP domain model has a flexible-schema or extreme-write-throughput requirement that would justify NoSQL's trade-offs.

**Decision:** PostgreSQL, one schema per service (per [Microservices.md](Microservices.md) data-ownership rule), as the default store for all 12 services.

**Consequences:** Simpler operational surface (one database technology to run and back up, see [05_Database/BackupStrategy.md](../05_Database/BackupStrategy.md)); revisit only if a specific service demonstrates a workload PostgreSQL genuinely can't serve well (e.g., high-frequency live-location writes might eventually warrant a specialized store — not needed at Phase 1-3 scale).

## ADR-004: Offline-Tolerant, Not Offline-First, Mobile Architecture

**Status:** Accepted

**Context:** Hill-station connectivity is unreliable (patchy 2G/3G, frequent drops), but building a fully offline-first mobile architecture (local-first data, conflict-free replication) is a significant engineering investment that [00_Project_Overview/ProjectScope.md](../00_Project_Overview/ProjectScope.md) explicitly excludes from V1.

**Decision:** Mobile apps queue and retry critical writes (booking, SOS, status updates) locally with backoff, and degrade gracefully under constrained bandwidth (NFR-17), but do not support full offline operation (e.g., booking a ride with zero connectivity end-to-end is out of scope).

**Consequences:** SOS and trip-status updates work acceptably under intermittent connectivity; a rider with zero connectivity for an extended period simply cannot book — an accepted limitation, revisit if hill-station data shows this materially blocks Phase 3 adoption.

## ADR-005: Region Selection — AWS ap-south-1 (Mumbai)

**Status:** Accepted

**Context:** No AWS region is physically close to Jammu & Kashmir; ap-south-1 (Mumbai) is the nearest fully-featured region.

**Decision:** Deploy in ap-south-1 for Phase 1-3. Revisit only if AWS launches a closer region or if measured latency proves incompatible with the 2-second booking target (NFR-1).

**Consequences:** Some irreducible network latency between Kashmir client devices and backend infrastructure — mitigated by client-side design (ADR-004) rather than infrastructure placement, since infrastructure placement has no better option today.

## ADR-006: Fare-Floor Authorization Lives in partner-service, Enforcement Lives in pricing-service

**Status:** Accepted

**Context:** BR-9 requires that a zone fare floor can only be set if a signed/pilot union agreement exists. This spans two bounded contexts (Union & Partner, Pricing) per [DDD.md](DDD.md).

**Decision:** partner-service is the source of truth for *whether* a fare floor is authorized (owns `UnionAgreement`); pricing-service is the source of truth for the fare-floor *value* and enforces the authorization check via a synchronous call to partner-service at write time (see [LLD.md](LLD.md) pricing-service).

**Consequences:** A small synchronous coupling between two otherwise-independent services, accepted because this is a low-frequency admin-write operation (not on the booking hot path) where correctness matters more than decoupling purity.

## ADR-007: Service Decomposition to 12 — Geography, Location, and Support Split Out

**Status:** Accepted (2026-07-03) — partially supersedes ADR-001; **deployment topology superseded by ADR-010 (2026-07-07)** — the 12 boundaries are kept as monolith modules (each its own schema), still extractable to services later

**Context:** The Architecture Review Board found that ADR-001's 9-service split had **collapsed Geography & Zones into pricing-service and had no home at all for two structural capabilities**: high-frequency driver-location ingestion and support/dispute ticketing. As a result the schema referenced `zone_id` and driver location everywhere but modelled neither, and the AdminAPI exposed a disputes surface with no backing entity. These are not features to defer — they are the spatial and operational substrate a ride-hailing platform runs on.

**Decision:** Split three services out, taking the count from 9 to **12**:
- **geography-service** — owns the `Zone` aggregate (PostGIS boundaries, versioned) and geofenced routes; realises the DDD "Geography & Zones" bounded context that ADR-001 had folded into Pricing. Pricing consumes zone data; it no longer owns it.
- **location-service** — owns driver-location ingest and the nearest-driver query, backed by **Redis GEO** as the hot store with a durable Postgres last-known table. This is the one place ADR-003's "PostgreSQL default" is deliberately supplemented: the live-location write profile (thousands of upserts/sec, scaling with online drivers) is exactly the "specialized store" ADR-003 anticipated might eventually be warranted — it is warranted now, for this path only. Postgres remains the system of record everywhere else.
- **support-service** — owns `support_tickets`, `ticket_events`, and `disputes`.

Two supporting decisions recorded here: the **transactional outbox** is mandatory for every event-publishing service (fixes the lost-event dual-write problem), and **default-deny Kubernetes NetworkPolicies** enforce east-west segmentation (making the payments-service isolation claim real). Full maker-checker/admin-audit store lives in admin-gateway (see [05_Database/Schema.md](../05_Database/Schema.md)).

**Consequences:** Three more deployable units and their pipelines (justified — each has a distinct data set and, for location-service especially, a radically different scaling profile that must scale independently). Redis GEO is now a correctness-relevant dependency on the dispatch path, mitigated by a PostGIS `ST_DWithin` fallback (NFR-6). Coarse-grained-elsewhere (ADR-001's spirit) still holds: fraud detection folds into safety-service for V1 rather than becoming a 13th service. See [Microservices.md](Microservices.md), [CapacityModel.md](CapacityModel.md), [../01_Business/RuleTraceabilityMatrix.md](../01_Business/RuleTraceabilityMatrix.md).

## ADR-008: Event Bus — AWS MSK (Managed Kafka)

**Status:** Accepted (2026-07-05) — resolves the "Kafka vs. managed alternative" open question in [HLD.md](HLD.md)

**Context:** [HLD.md](HLD.md) left the event-bus technology as an open decision (Kafka vs. a RabbitMQ-class managed broker), to be resolved before Phase 1 infra buildout. At [regional MVP event volumes](CapacityModel.md) (~10 events/ride; ~10k events/s only at the deliberately-rejected Scenario B), *any* mainstream broker is throughput-sufficient — so this is an ops-cost and forward-compatibility decision, not a scale one. Two facts constrain the choice: (1) [EventArchitecture.md](EventArchitecture.md) already commits to **Kafka-specific semantics** — partition key = aggregate ID for per-aggregate ordering ("what makes the ordering guarantee actually hold *on Kafka*"), a dead-letter topic, an SOS priority topic, and a **Debezium/CDC** upgrade path for the outbox relay; (2) the deferred Phase-2 analytics/fraud pipeline is documented as **Kafka → Hadoop/Elasticsearch** ([IndustryBenchmark.md § 5](IndustryBenchmark.md), [../01_Business/RuleTraceabilityMatrix.md](../01_Business/RuleTraceabilityMatrix.md)). A RabbitMQ-class broker lacks Kafka's partition/replay semantics that these already assume, so choosing it would mean a broker migration when analytics lands.

**Decision:** Use **AWS MSK (managed Kafka)** as the event bus for all async domain events. Start on **MSK Serverless** (or a minimal provisioned cluster) at Phase 1 to keep ops burden low, scaling brokers/partitions by measured need. The [transactional outbox](EventArchitecture.md) keeps the *publish contract* broker-agnostic, but the *technology* is fixed to Kafka so the ordering model, DLQ, priority-topic, and CDC-relay assumptions already written down hold without rework.

**Consequences:** Managed Kafka removes the self-managed-Kafka ops burden that was the main argument for a simpler broker, while preserving forward-compatibility with the Phase-2 analytics pipeline and the Debezium relay upgrade — no broker migration later. Cost is higher than a bare RabbitMQ at trivial MVP volume (accepted: MSK Serverless keeps the floor low, and avoiding a future migration of every publisher/consumer is worth more than the early saving). Kafka remains **off the location hot path** — location ingest is Redis GEO, not the bus ([ADR-007](ArchitectureDecisionRecord.md), [IndustryBenchmark.md § 3](IndustryBenchmark.md)); this ADR governs domain events only.

## ADR-009: Live-Tracking Transport — Server-Sent Events (SSE) with Polling Fallback

**Status:** Accepted (2026-07-05) — resolves review finding **H-4** ([../ReviewRemediationLog.md](../ReviewRemediationLog.md)) and the transport question deferred by [CapacityModel.md](CapacityModel.md) and [../06_APIs/RideAPI.md](../06_APIs/RideAPI.md)

**Context:** Live trip tracking (FR-14, NFR-2 1s cadence) needs a real-time transport, left open as "WebSocket vs. poll" (H-4). [CapacityModel.md](CapacityModel.md) sizes this at ~100 connections (Scenario A) rising to ~800 at the tourist peak (Scenario A′) — well below the ~1M (Scenario B) that would demand a dedicated connection tier. The decisive observation: **this connection is push-dominant (server→client).** The updates that flow over it — driver location approaching the rider, ride-state changes — originate server-side. The two *client→server* real-time paths already have their own channels and do **not** need this socket: driver location ingest goes to location-service over REST (BR-64), and dispatch offers reach the driver via notification-service push ([Microservices.md dispatch design](Microservices.md)). So the full-duplex capability of WebSocket would be unused complexity.

**Decision:** Use **Server-Sent Events (SSE)** — server→client push over a long-lived HTTP response — as the live-tracking transport, with **short-interval REST polling as the fallback** when SSE cannot be established on a degraded connection (NFR-17). This holds for V1 **and** through the Phase-3 tourist peak; SSE connections are cheap (one held-open HTTP response each) and ~800 concurrent is comfortable on the existing service tier with HPA, so no dedicated connection tier is provisioned yet. WebSocket is explicitly **not** adopted.

**Consequences:** Simpler than WebSocket — SSE runs over ordinary HTTP/2, passes through proxies and mobile-carrier NAT/firewalls cleanly (a real concern on hill-station 2G/3G), and **auto-reconnects natively via `Last-Event-ID`**, which dovetails with the offline-tolerant client (ADR-004). The polling fallback guarantees the feature degrades rather than fails on bad networks (NFR-6/NFR-17). Trade-off: if a future feature genuinely needs low-latency **bidirectional** streaming over one socket (e.g., in-app rider↔driver chat — not in V1 scope, [../01_Business/RuleTraceabilityMatrix.md](../01_Business/RuleTraceabilityMatrix.md)), WebSocket would be revisited then. **Scale trigger:** if concurrent tracking connections approach the Scenario-B regime, introduce a dedicated connection tier / managed pub-sub ([CapacityModel.md](CapacityModel.md)) — deferred, not designed for now.

## ADR-010: Ship as a Modular Monolith at MVP, Extractable to the 12 Services Later

**Status:** Accepted (2026-07-07) — supersedes the *deployment topology* of ADR-001 and ADR-007 (the service **boundaries** are retained as modules, not discarded); reframes ADR-002, ADR-003, and ADR-008 for MVP (see Consequences)

**Context:** ADR-001/ADR-007 chose 12 coarse-grained microservices. That is the right *target* shape, but for a single-city Srinagar MVP with a small team it front-loads real cost: 12 pipelines, 12 deploys, network hops + retries/circuit-breakers on the booking hot path, distributed-transaction complexity, and an event bus — all before there is production load to justify them ([CapacityModel.md](CapacityModel.md) sizes MVP well below where independent scaling matters). [Microservices.md](Microservices.md) itself concedes "a single monolith would be simpler to ship for Srinagar MVP." The design's real assets — the DDD bounded contexts, per-service schema ownership, no cross-service FKs, the transactional outbox, and the BR traceability — are **module-level** properties, not deployment-level ones: they survive intact in a monolith. What we want is the microservices *structure* without the microservices *operational tax*, and a path to split later without a rewrite.

**Decision:** Ship **one FastAPI application** (`app/`) composed of **one module per bounded context** (`app/modules/{identity,ride,pricing,payments,driver,partner,safety,notification,geography,location,support}` + `app/admin/`). The module boundaries are exactly the 12 service boundaries. To keep it genuinely modular and extractable:
- **One database, one schema per module** (schemas named per [05_Database/NamingConvention.md](../05_Database/NamingConvention.md): `identity_service`, `ride_service`, … *(schema names aligned to the naming convention 2026-07-09; the decision — one owned schema per module — is unchanged)*), preserving the ADR-003 ownership rule and the **no cross-schema FK** discipline. A module touches only its own schema.
- **Cross-module calls go through each module's `public.py` facade in-process** — never by importing another module's `repositories`/`models`. This is the same seam REST drew between services; extraction = swap the facade caller for an HTTP client.
- **Domain events keep the transactional outbox**, but a crash-safe **in-process dispatcher** (`app/events/`) delivers them instead of Kafka. The *publish contract* is unchanged, so ADR-008's MSK/Kafka is **deferred, not cancelled** — the relay's `dispatch()` is swapped for a Kafka producer when async delivery is extracted.
- **Shared cross-cutting code** (errors/ZRT catalog, request-id + JWT middleware, base client, observability) stays in `libs/zaroorat_shared`, reused unchanged.

**Consequences:** Far lower MVP operational surface — one image, one deploy, one Helm value set, no east-west network calls or bus to run; booking-critical calls become in-process function calls (removing a class of retry/circuit-breaker/latency concern). ADR-002's decoupling still holds *logically* (async side effects via the outbox/dispatcher) but runs in-process, so a heavy consumer can't yet be scaled independently — accepted at MVP volume. **Extraction path is explicit and cheap** precisely because the boundaries, schemas, facades, and outbox were preserved: a module that outgrows the monolith (location-service's write profile is the likely first, per ADR-007) is lifted out by pointing its schema at its own DB, replacing `public.py` callers with a client, and swapping its outbox relay to Kafka — no domain rewrite. **Extraction trigger:** independent scaling need, team scaling past comfortable single-codebase ownership, or a module whose deploy cadence/latency genuinely conflicts with the rest (pricing and payments are the ADR-001-cited candidates). The `docs/specs/` build sub-plans still apply unchanged — where a task says "scaffold X-service," it now means the `app/modules/X` module (1:1 mapping).

## Template for Future ADRs

```
## ADR-XXX: [Title]
**Status:** Proposed | Accepted | Superseded by ADR-YYY
**Context:** What forces are at play, what problem are we solving
**Decision:** What we decided
**Consequences:** What becomes easier/harder as a result
```
