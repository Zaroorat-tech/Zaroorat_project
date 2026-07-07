# Industry Benchmark — Uber / Rapido / Ola vs. Zaroorat

> Status: Authored 2026-07-05

Benchmarks Zaroorat's documented architecture against how large ride-hailing platforms (Uber, Ola, Rapido) actually build the same subsystems, and records where Zaroorat should **adopt**, **defer**, or **deliberately diverge**. This is a decision-input document, not a mandate — the recurring theme is that the hyperscale patterns solve a problem Zaroorat does not have at [regional MVP scale](CapacityModel.md), so most divergences are *correct*, and the value here is naming the **trigger** at which each one stops being correct.

Grounded in [Microservices.md](Microservices.md), [HLD.md](HLD.md), [EventArchitecture.md](EventArchitecture.md), [CapacityModel.md](CapacityModel.md), and [ArchitectureDecisionRecord.md](ArchitectureDecisionRecord.md). Scope decisions defer to [../01_Business/RuleTraceabilityMatrix.md](../01_Business/RuleTraceabilityMatrix.md). External sources are listed at the foot of this document.

## How to read this

The reference systems (Uber especially) are designed for **hundreds of metros and millions of concurrent rides** — Scenario B in [CapacityModel.md](CapacityModel.md). Zaroorat is a **single-region J&K platform** (Scenario A/A′). Copying Uber's architecture wholesale would be the classic mistake of importing a solution to a scale problem you don't have. So each row below asks two questions: *what do they do?* and *does that problem exist for Zaroorat yet?*

---

## 1. Geospatial indexing

| | Uber / Rapido | Zaroorat (current) | Gap / Action |
|---|---|---|---|
| Model | Discretize Earth into hierarchical cells — Uber S2, now **H3** hexagons — and use the **cell ID as a shard key** for the whole dispatch system | **PostGIS** polygons for zone boundaries ([geography-service](Microservices.md)) + **Redis GEO** for driver points ([location-service](Microservices.md)) | **Diverge — correct for now.** Cell-ID sharding exists to spread *200k+ location writes/s across ~20–40 nodes* (Scenario B). At 125–833 writes/s (Scenario A/A′) a single Redis `GEOSEARCH` node and PostGIS `ST_DWithin` serve the same queries with far less machinery. |
| When to reconsider | — | — | **Trigger:** location writes > ~50k/s on one Redis node (already the top row of the [CapacityModel scaling-trigger table](CapacityModel.md)). At that point, shard the GEO store by zone — and an H3/S2 cell ID becomes the natural shard key. Worth noting now so the eventual shard key isn't a surprise. |

**Recommendation:** No change for V1. Do, however, store an **H3 cell index alongside each zone** as a cheap forward-compatibility hedge — it costs nothing now and makes the future shard-by-cell migration mechanical rather than a redesign. Track as a **Future** item, not V1 (per [RuleTraceabilityMatrix](../01_Business/RuleTraceabilityMatrix.md)).

## 2. Dispatch / matching

| | Uber / Rapido | Zaroorat (current) | Gap / Action |
|---|---|---|---|
| Engine | **DISCO** — dispatch workers on NodeJS, made cooperative/fault-tolerant by **ringpop** (consistent hashing + SWIM gossip membership + RPC), so cells are re-balanced across workers as nodes join/leave | **Stateless dispatch worker in ride-service**, nearest-eligible via location-service `GEOSEARCH`, offer written to `ride_offers`, accept guarded by a **Redis `SET NX` lock + conditional `UPDATE`** so exactly one accept wins ([Microservices.md dispatch design](Microservices.md)) | **Diverge — correct.** Ringpop's gossip/consistent-hashing layer exists to coordinate *many* dispatch workers sharded by cell. Zaroorat's correctness comes from the **data layer** (Redis lock + conditional update), not from in-process coordination — which is simpler and just as correct at 1 offer/s. |
| Re-dispatch | Priority engine + expanding search on miss | Match-Timeout job advances `sequence_no`, expands radius on repeated misses ([../09_Backend/BackgroundJobs.md](../09_Backend/BackgroundJobs.md)) | **Parity.** Same behaviour, driven by a background job rather than a bespoke engine. Adequate for V1. |

**Recommendation:** Keep the stateless-worker design. It already resolves the [HLD open question](HLD.md) ("stateful in-memory vs. worker") the right way. **Trigger** to revisit: match-query fan-out sustained > ~1k/s (Scenario B territory) — only then does partitioning workers by zone with a membership protocol pay for itself.

## 3. Driver-location ingest (the dominant load)

| | Uber / Rapido | Zaroorat (current) | Gap / Action |
|---|---|---|---|
| Path | Driver app pings every ~4s → WAF/LB → **Kafka REST** as the ingest hub → worker memory + DB + dispatch copy | Driver app ping (2–5s, BR-64) → **location-service** → **Redis GEO** hot store + durable Postgres last-known table ([ADR-007](ArchitectureDecisionRecord.md)) | **Diverge — correct.** Uber routes location through Kafka because the write volume (hundreds of thousands/s) needs a partitioned log to absorb it. At 125–833 writes/s, a direct write to Redis GEO is lower-latency and simpler. Both docs agree on the key insight: **location ingest, not booking, is the dominant write load** — [CapacityModel.md](CapacityModel.md) states this explicitly. |

**Recommendation:** No change. This is the single most important place *not* to over-build — putting Kafka on the per-ping hot path at Scenario A scale would add latency and ops burden for zero benefit. **Trigger:** same as §1 (>~50k writes/s), at which point a partitioned ingest log in front of the geo store becomes justified.

## 4. Datastore

| | Uber / Rapido | Zaroorat (current) | Gap / Action |
|---|---|---|---|
| Store | Migrated **off** PostgreSQL to **Schemaless** (in-house on MySQL), **Cassandra**, **Riak** for availability/scale; RDBMS couldn't scale writes | **PostgreSQL**, one schema per service, `numeric` money, append-only ledgers ([ADR-003](ArchitectureDecisionRecord.md), [../05_Database/AuditTables.md](../05_Database/AuditTables.md)) | **Diverge — correct, and deliberately so.** Uber left Postgres for *scale*; Zaroorat stays on Postgres for *correctness* — ledger/commission integrity (BR-7, BR-8) and the [11-state ride machine](../01_Business/BusinessRules.md) want transactions and relational integrity, which the NoSQL stores trade away. At Scenario A/A′ volumes Postgres is nowhere near its write ceiling. |
| Trace storage | High-cardinality GPS traces in a time-series/columnar tier | `ride_gps_traces` in Postgres, [monthly partitioning + 90-day purge](../05_Database/PartitionStrategy.md) when needed | **Parity for V1.** [CapacityModel](CapacityModel.md) shows traces stay bounded (~0.9M/day Scenario A, ~17M/day A′) — Postgres handles it. **Trigger:** if trace growth threatens primary IOPS, move to a time-series tier + downsample. Already a documented scaling trigger. |

**Recommendation:** No change. The one place ADR-003's "Postgres default" is already supplemented — Redis GEO for live location — is exactly right and already documented. Do not chase Uber's NoSQL migration; it solves a problem the ledger requirements make undesirable to have.

## 5. Event streaming

| | Uber / Rapido | Zaroorat (current) | Gap / Action |
|---|---|---|---|
| Bus | Kafka as both the location hub **and** the analytics/log pipeline (→ Hadoop, Elasticsearch/Kibana) | Kafka-class event bus for **domain events only** (RideCompleted → payments + notification), every publisher on the **transactional outbox** ([EventArchitecture.md](EventArchitecture.md), [ADR-007](ArchitectureDecisionRecord.md)) | **Partial adopt — correct scoping.** Zaroorat rightly uses the bus for *decoupling* (side effects) but **not** for the location hot path (§3) or analytics. The **transactional outbox** is a genuine best-practice Zaroorat has and many tutorials omit — it closes the dual-write lost-event gap. |
| Analytics pipeline | Kafka → Hadoop → Elasticsearch, fraud/ML on historical data | Streaming analytics warehouse **deferred** ([RuleTraceabilityMatrix](../01_Business/RuleTraceabilityMatrix.md)); fraud detection (BR-43–47) **P2**, folded into safety-service for V1 | **Defer — correct.** A Hadoop/ES analytics stack is a Phase-2+ concern; standing it up for a single-city MVP is premature. Stated explicitly as deferred, which keeps scope honest. |

**Recommendation — resolved *(2026-07-05)*:** the bus technology is now decided — **AWS MSK (managed Kafka), on MSK Serverless at Phase 1** ([ADR-008](ArchitectureDecisionRecord.md)). Kafka was chosen over a RabbitMQ-class broker not for throughput (any broker suffices at ~10 events/ride) but because [EventArchitecture.md](EventArchitecture.md) already commits to Kafka partition/ordering semantics, a CDC/Debezium relay upgrade path, and the Phase-2 analytics pipeline assumes Kafka — so a simpler broker would force a later migration. Managed MSK removes the ops burden that was the only argument against Kafka.

## 6. Live-tracking transport

| | Uber / Rapido | Zaroorat (current) | Gap / Action |
|---|---|---|---|
| Transport | Persistent **WebSockets** (NodeJS) for rider↔driver real-time updates; a dedicated connection tier at scale | **SSE + polling fallback** ([ADR-009](ArchitectureDecisionRecord.md)) — WebSocket deliberately not adopted | **Diverge — correct.** Uber's socket is bidirectional because the driver app sends and receives over it. Zaroorat's tracking connection is **push-dominant** (server→client); the client→server paths (location ingest, dispatch offers) already have their own channels, so WebSocket's full-duplex is unused complexity. SSE is proxy/NAT-friendly and auto-reconnects — a better fit for Kashmir connectivity. |

**Recommendation — resolved *(2026-07-05)*:** **SSE with a REST polling fallback**, for V1 *and* through the tourist peak ([ADR-009](ArchitectureDecisionRecord.md)). WebSocket was reconsidered and *not* adopted: the tracking connection is push-dominant, so full-duplex buys nothing here, while SSE's native `Last-Event-ID` reconnect and proxy-friendliness suit degraded hill-station networks. ~800 concurrent SSE connections (Scenario A′) sit comfortably on the existing tier — a dedicated connection tier is deferred to Scenario B.

## 7. ETA & routing

| | Uber / Rapido | Zaroorat (current) | Gap / Action |
|---|---|---|---|
| ETA | Road-network graph, Dijkstra/contraction-hierarchies via **OSRM**, live traffic from the fleet's own GPS pings; Google Maps API for maps/ETA | Fare estimate uses zone/fixed-fare tables ([pricing-service](Microservices.md), [../01_Business/PricingModel.md](../01_Business/PricingModel.md)); routing/ETA relies on the mobile map SDK | **Diverge — correct for V1.** Zaroorat's pricing is **zone- and fixed-route-based** (union-negotiated fare floors, BR-9), not live-traffic dynamic pricing — so a self-hosted OSRM routing engine and fleet-derived traffic model are unnecessary. The map SDK's ETA is sufficient for display. |

**Recommendation:** No routing engine for V1. **Trigger** to reconsider: if pricing ever moves to distance/time-metered dynamic fares (not in current scope per [RuleTraceabilityMatrix](../01_Business/RuleTraceabilityMatrix.md)), a routing/ETA service becomes load-bearing. Until then, this is scope Zaroorat correctly does not carry.

## 8. Resilience & disaster recovery

| | Uber / Rapido | Zaroorat (current) | Gap / Action |
|---|---|---|---|
| DC failure | Backup datacenter reconstructs trip state from **driver-phone state digests** (no data replication) | Single region ([ADR-005](ArchitectureDecisionRecord.md) ap-south-1), [DR procedure](../13_Operations/DisasterRecovery.md) with India-only region constraint; mobile apps **offline-tolerant** queue critical writes ([ADR-004](ArchitectureDecisionRecord.md)) | **Partial parity, different mechanism.** Uber's phone-as-source-of-truth trick is a *cross-datacenter* failover technique. Zaroorat is single-region by design and constraint, so it doesn't need it — but the **client-side write queue** (ADR-004) is the same underlying idea applied to connectivity resilience rather than DC failover. |

**Recommendation:** No change for V1. Multi-region is the [explicitly deferred](HLD.md) first true re-architecture point. Worth borrowing one idea, though: the driver app already queues writes (ADR-004) — consider having it also **retain a recent trip-state snapshot** so an in-flight ride survives a backend blip, which is a cheap, single-region-friendly echo of Uber's state-digest resilience.

---

## Summary — what to actually do

| Priority | Action | Scope | Basis |
|---|---|---|---|
| ~~P0~~ **Done** | Live-tracking transport — **SSE + polling fallback** (WebSocket not adopted) | V1 | §6, [ADR-009](ArchitectureDecisionRecord.md) |
| ~~P0~~ **Done** | Event-bus technology — **AWS MSK (managed Kafka)**, MSK Serverless at Phase 1 | V1 | §5, [ADR-008](ArchitectureDecisionRecord.md) |
| **P2** | Stand up analytics/fraud pipeline (Kafka→warehouse) only when Phase 2 needs it | P2 | §5, [RuleTraceabilityMatrix](../01_Business/RuleTraceabilityMatrix.md) |
| **Future** | Store H3 cell index per zone now as a shard-key hedge | Future | §1 |
| **Future** | Driver-app trip-state snapshot for single-region resilience | Future | §8 |
| **No action — divergence is correct** | Geo cell-sharding, ringpop dispatch, Kafka location hub, NoSQL migration, OSRM routing | — | §1–4, §7 — all Scenario-B solutions Zaroorat doesn't need yet |

The through-line: **Zaroorat's architecture is not a smaller Uber — it's the right architecture for its actual scale.** Nearly every divergence from the reference systems is a deliberate, documented choice to *not* buy hyperscale machinery, with a named [scaling trigger](CapacityModel.md) for when the choice expires. With the event-bus ([ADR-008](ArchitectureDecisionRecord.md)) and live-tracking transport ([ADR-009](ArchitectureDecisionRecord.md)) now settled, the open architectural questions this benchmark surfaced are closed; the remaining items are **Future** hedges (§1, §8) that carry no V1 deadline.

---

## References (external)

- [System Design of Uber App — GeeksforGeeks](https://www.geeksforgeeks.org/system-design/system-design-of-uber-app-uber-system-architecture/)
- [H3: Uber's Hexagonal Hierarchical Spatial Index — Uber Engineering](https://www.uber.com/us/en/blog/h3/)
- [uber/h3 — Hexagonal hierarchical geospatial indexing system (GitHub)](https://github.com/uber/h3)
- [Designing a Real-Time Ride-Hailing System Architecture (Uber) — Medium](https://ashutoshkumars1ngh.medium.com/designing-a-real-time-ride-hailing-system-architecture-uber-643ca23c863f)
- [Uber / Ola / Lyft System Design — CodeKarle](https://www.codekarle.com/system-design/Uber-system-design.html)
- [Navigating India — The Journey of Ola Maps (Ola Blog)](https://blog.olacabs.com/navigating-india-the-journey-of-ola-map/)
