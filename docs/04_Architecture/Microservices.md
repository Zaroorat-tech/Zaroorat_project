# Microservices

> Status: Reviewed — 2026-07-02

Maps [DDD.md](DDD.md) bounded contexts to deployable FastAPI services. Per [09_Backend](../09_Backend/) conventions, each service is an independently deployable Python/FastAPI application.

> **MVP deployment superseded by ADR-010 *(added 2026-07-09)*.** The MVP ships as a **single modular-monolith deployable** ([ArchitectureDecisionRecord.md](ArchitectureDecisionRecord.md#adr-010-ship-as-a-modular-monolith-at-mvp-extractable-to-the-12-services-later)), not 12 deployed services. The 12 services below are retained **exactly as module boundaries** (`app/modules/<name>`, one schema each, `public.py` facades, transactional outbox) and are the **extraction target** — the count and boundaries stand; only the deployment topology changed. Sections below describing independent deploy / scaling / pipelines therefore read as the **target** shape, not what runs at MVP.

## Service List

| Service | Bounded Context(s) | Key Responsibilities |
|---|---|---|
| **identity-service** | Identity & Access | OTP auth, token issuance/refresh, RBAC role storage |
| **ride-service** | Ride Lifecycle | Ride request, matching orchestration, trip state machine |
| **pricing-service** | Pricing, Geography & Zones | Fare calculation, zone config, fare-floor enforcement, fixed-fare route tables |
| **payments-service** | Payments & Ledger | Payment capture, commission calculation, cash-receivable ledger, payout runs |
| **driver-service** | Driver Verification | Document submission, verification workflow, driver profile |
| **partner-service** | Union & Partner | Union/partner profiles, agreement terms, driver-union attribution |
| **safety-service** | Trust & Safety | SOS handling, live trip sharing, ratings |
| **notification-service** | Notifications | Push + SMS fallback delivery; device-token registry |
| **geography-service** | Geography & Zones | Zone definitions (PostGIS boundaries, versioned), geofenced tourist routes — *added 2026-07-03* |
| **location-service** | Driver Location | High-frequency driver location ingest, Redis GEO hot store, nearest-driver spatial query — *added 2026-07-03* |
| **support-service** | Trust & Safety (Support) | Support tickets, SLA/escalation, disputes — *added 2026-07-03* |
| **admin-gateway** | Admin & Reporting | Aggregated read APIs for the React Admin console; owns only the maker-checker (`approval_requests`) and admin audit store (BR-120/BR-122), no domain write authority |

> **Service list revised 2026-07-03 (Architecture Review Board):** the original 9-service list omitted three capabilities the platform structurally depends on. **geography-service** and **location-service** were the critical omissions — the DDD "Geography & Zones" bounded context and the driver-location hot path were referenced everywhere (`zone_id`, live tracking, matching) but owned by no service. **support-service** realises the BR-32/BR-52–BR-55 ticketing + disputes surface the Admin API already assumed. See [../01_Business/RuleTraceabilityMatrix.md](../01_Business/RuleTraceabilityMatrix.md). Fraud detection (BR-43–47) is **deferred to Phase 2** and, for V1 flag capture, folds into safety-service rather than warranting its own service yet.

## Why Not a Monolith

A single monolith would be simpler to ship for Srinagar MVP, but two Kashmir-specific pressures argue against it early: (1) **Pricing changes far more frequently and urgently than the rest of the system** — zone/fare-floor updates happen as union negotiations close, and coupling a pricing deploy to a full app deploy risks slowing down exactly the workflow ([01_Business/BusinessWorkflow.md](../01_Business/BusinessWorkflow.md) Section 7) the business depends on; (2) **Payments/Ledger correctness is the highest-consequence code in the system** (BR-7, BR-8) and benefits from an isolated deploy/test/audit boundary. See [ArchitectureDecisionRecord.md](ArchitectureDecisionRecord.md) ADR-002.

That said, services are intentionally coarse-grained (12 services after the 2026-07-03 revision, not 20+) — see ADR-003 for why we're not going further toward one-service-per-aggregate at this scale. The three added services (geography, location, support) each own a distinct data set and scaling profile (location-service in particular has a radically different write profile — thousands of location upserts/sec — that must scale independently of everything else), which is exactly the justification for a service boundary rather than a module.

## Service Communication

- **Synchronous (REST, internal):** ride-service → pricing-service (fare quote), ride-service → driver-service (eligibility check), ride-service → location-service (nearest-driver query), ride-service → geography-service (pickup/dropoff zone resolution), payments-service → partner-service (commission terms lookup)
- **Asynchronous (event bus):** Domain events from [DDD.md](DDD.md) / [EventArchitecture.md](EventArchitecture.md) — e.g., `RideCompleted` triggers payments-service and notification-service independently, without ride-service needing to know either exists. All publishers use the **transactional outbox** (EventArchitecture.md) so no event is lost on crash.

## Dispatch / Matching Design *(added 2026-07-03, review finding C-3)*

Matching is an internal dispatch worker in ride-service — **not** a repeated SQL poll over the `rides` table (which does not survive concurrency). The flow:

1. On `RideRequested`, the worker queries **location-service** (`GEOSEARCH` over Redis GEO) for the nearest eligible drivers in the pickup zone (BR-19), filtered by driver-service eligibility (verified, `active`, vehicle in good standing, not already on a ride — BR-11/BR-62/BR-66).
2. It writes a `ride_offers` row (`status='offered'`, `expires_at` = BR-16 window) and notifies the driver.
3. Accept is guarded by a Redis `SET NX` lock on `driver:{id}:offer` **and** a conditional `UPDATE ride_offers SET status='accepted' WHERE status='offered'` — only one accept wins; losers get `ZRT-2001` (ES-16). `rides.driver_id` is set only on the winning accept.
4. On decline/timeout, the Match Timeout job ([../09_Backend/BackgroundJobs.md](../09_Backend/BackgroundJobs.md)) advances `sequence_no` to the next driver (BR-20), expanding radius on repeated misses (FR-12), until accepted or `no_driver_found` (BR-85).

This resolves the HLD "stateful in-memory vs. worker" open question in favour of a **stateless worker backed by Redis locks + `ride_offers` as durable offer state** — horizontally scalable (multiple workers, partitioned by zone) with correctness enforced at the data layer, not in process memory.

## Data Ownership

Each service owns its own data per [05_Database/Schema.md](../05_Database/Schema.md) — no service reads another service's database directly. Cross-service data needs are served via API calls or event-driven read models (admin-gateway is the primary consumer of cross-context read models).

## Deployment Unit Mapping

Maps to [10_DevOps/Docker.md](../10_DevOps/Docker.md) / [Kubernetes.md](../10_DevOps/Kubernetes.md): each service above is one container image, one Kubernetes Deployment, independently scalable — pricing-service and ride-service are expected to need the tightest latency SLAs (NFR-1, NFR-4) and may warrant more replicas than, say, partner-service.

## MVP Deployment Note

> **Superseded by ADR-010 *(updated 2026-07-09)*.** For Phase 1 (Srinagar MVP) the 12 boundaries ship as **one deployable modular monolith**, *not* separately deployable units ([ArchitectureDecisionRecord.md](ArchitectureDecisionRecord.md#adr-010-ship-as-a-modular-monolith-at-mvp-extractable-to-the-12-services-later)). [CapacityModel.md](CapacityModel.md) sizes MVP well below where independent scaling matters. The boundaries still exist from day one — as modules (`public.py` facades, per-module schema ownership, transactional outbox) rather than services — so extraction to independently deployable, independently scalable services later ([00_Project_Overview/Goals.md](../00_Project_Overview/Goals.md) NFR-8 horizontal scaling target) is a *move, not a re-architecture*. The original per-service Phase-1 framing below is retained as the extraction target.
