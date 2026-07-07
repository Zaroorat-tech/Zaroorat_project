# Capacity & Load Model

> Status: Authored 2026-07-03 — Architecture Review Board remediation (previously a Missing Document)

Translates user/driver targets into concrete throughput, connection, storage, and IOPS budgets — so scaling decisions and load-test targets ([../11_Testing/LoadTesting.md](../11_Testing/LoadTesting.md)) are driven by arithmetic, not vibes. Calibrated to the NFRs in [../03_Requirements/NonFunctionalRequirements.md](../03_Requirements/NonFunctionalRequirements.md).

## Why two scenarios

The pre-development review was asked to judge Zaroorat against **10M users / 1M drivers / 500k concurrent rides / multi-region**. The documentation, however, is scoped to a **Kashmir regional platform** (~500 active drivers Phase 1, single region, 99.9% uptime). These imply *radically* different systems. This model sizes **both**, honestly, so the sponsor can see exactly where the current architecture holds and where the hyperscale number would force a re-architecture. **Decision input, not a decision:** the sponsor must pick the target (see [../01_Business/BRD.md](../01_Business/BRD.md) §0 framing).

> **Architecture recommendation *(2026-07-05, pending sponsor sign-off)*:** target **Scenario A/A′ — the regional J&K platform** — and explicitly reject Scenario B as a design target. The whole documentation set already commits to it: single region ([ADR-005](ArchitectureDecisionRecord.md)), union-first J&K mission ([../00_Project_Overview/Vision.md](../00_Project_Overview/Vision.md)), 99.9%/regional NFRs, and the deliberate divergences from hyperscale patterns catalogued in [IndustryBenchmark.md](IndustryBenchmark.md). Scenario B's 500k *concurrent* rides exceeds what Uber runs in nearly any single metro (see Scenario B verdict below) and is almost certainly the wrong target for J&K. This does **not** strand growth: the documented [scaling triggers](#scaling-triggers-act-on-these-measured--not-preemptive) let the regional design scale by measured need, and multi-region remains a clean (deferred) extension point rather than a premature cost. The sponsor retains the call; this is the architecture team's recommended input.

The single most important insight below: **driver location ingestion — not booking — is the dominant load** in any ride-hailing system, and it scales with *online drivers*, not rides.

---

## Workload drivers (the formulas)

| Signal | Formula | Notes |
|---|---|---|
| Location writes/sec | `online_drivers ÷ ping_interval` | ping_interval 2–5s (BR-64); the dominant write load |
| New rides/sec (sustained) | `concurrent_rides ÷ avg_ride_seconds` | avg ride ≈ 20 min = 1200s |
| Peak rides/sec | `sustained × peak_factor` | peak_factor ≈ 2.5 (tourist/rush spikes) |
| Fare estimates/sec | `new_rides/sec × estimate_ratio` | estimate_ratio ≈ 3 (riders price-check before booking) |
| Match queries/sec | `new_rides/sec × avg_offers_per_ride` | avg_offers ≈ 2–4 (re-dispatch) |
| Events/sec (Kafka) | `new_rides/sec × events_per_ride` | events_per_ride ≈ 10 (lifecycle + payment) |
| Live-tracking connections | `concurrent_rides × 2` | rider + driver per active ride |
| Ride rows/day | `new_rides/sec × 86,400` | drives partitioning trigger |
| GPS-trace rows/day | `ride_rows/day × (avg_ride_seconds ÷ trace_interval)` | trace_interval ≈ 5s → 240 pts/ride |

---

## Scenario A — Regional MVP (Phase 1–2, Srinagar)

Inputs: 500 online drivers (peak), ~50 concurrent rides (peak), 4s ping interval.

| Metric | Value | Verdict |
|---|---|---|
| Location writes/sec | 500 ÷ 4 = **125/s** | Trivial for one Redis node |
| Sustained rides/sec | 50 ÷ 1200 ≈ **0.04/s** | — |
| Peak rides/sec | ~**0.1/s** | Trivial |
| Fare estimates/sec | ~**0.3/s** | Well under NFR-4 budget |
| Live connections | ~**100** | Trivial |
| Ride rows/day | ~**3,600** | Unpartitioned Postgres for years ([PartitionStrategy.md](../05_Database/PartitionStrategy.md)) |
| GPS-trace rows/day | ~**0.9M** | Fine with 90-day retention + partitioning |

**Verdict:** the documented architecture (2 replicas/service, single RDS + PostGIS, one Redis, managed Kafka) is **comfortably over-provisioned** for Scenario A. No concern. This validates the "no partitioning / no sharding at MVP" decisions.

## Scenario A′ — Phase 3 tourist peak

Inputs: ~2,500 online drivers, ~400 concurrent rides, 3s ping.

| Metric | Value | Verdict |
|---|---|---|
| Location writes/sec | 2,500 ÷ 3 ≈ **833/s** | Still one Redis node; monitor |
| Peak rides/sec | (400÷1200)×2.5 ≈ **0.8/s** | Fine |
| Fare estimates/sec | ~**2.5/s** | Fine |
| Live connections | ~**800** | Fine on the existing tier via SSE ([ADR-009](ArchitectureDecisionRecord.md)); no dedicated connection tier needed yet |
| GPS-trace rows/day | ~**17M/day** | Partition `ride_gps_traces` monthly; 90-day purge keeps it bounded |

**Verdict:** holds on the current design with HPA scaling ride/pricing/location replicas ahead of May 1. The live-tracking transport that finding H-4 flagged here is now decided — **SSE with a polling fallback** ([ADR-009](ArchitectureDecisionRecord.md)); ~800 SSE connections sit comfortably on the existing tier, so no dedicated connection tier is provisioned at this scale.

---

## Scenario B — Board hyperscale mandate (10M users / 1M drivers / 500k concurrent rides)

Inputs: assume ~600k online drivers, 500k concurrent rides, 3s ping.

| Metric | Value | Consequence |
|---|---|---|
| **Location writes/sec** | 600k ÷ 3 = **200,000/s** | Single Redis (~100k ops/s/node) is impossible — needs **GEO sharded across ~20–40 nodes by zone**, or a purpose-built geo store |
| Sustained rides/sec | 500k ÷ 1200 ≈ **417/s** | — |
| Peak rides/sec | ~**1,040/s** | ride-service + pricing must handle ~1k writes/s + ~3k estimate reads/s |
| Fare estimates/sec | ~**3,100/s** | Redis-cached config essential; pricing horizontally scaled |
| Match queries/sec | ~**1,700/s** | Geo query fan-out — the hard real-time path |
| Kafka events/sec | ~**10,000/s** | Fine for Kafka, but consumers must scale + partition by aggregate |
| **Live connections** | ~**1,000,000** | A dedicated connection tier / managed pub-sub; not a side feature |
| **Ride rows/day** | ~**36M/day** | Mandatory partitioning; single primary insufficient → **shard by zone/region** |
| **GPS-trace rows/day** | ~**8.6 billion/day** | **Cannot** live in primary Postgres — needs a time-series/columnar tier + aggressive downsampling |

**Verdict:** Scenario B is **not** the documented architecture. It requires: geo-sharded location store, database **sharding** (not just partitioning), a separate high-cardinality time-series store for traces, a dedicated million-connection tracking tier, **multi-region** (explicitly deferred in [HLD.md](HLD.md)/ADR-005), and a streaming analytics warehouse (deferred, [RuleTraceabilityMatrix.md](../01_Business/RuleTraceabilityMatrix.md)). Reaching it is a **re-architecture, not a scale-up** — and, for context, 500k *concurrent* rides exceeds what Uber runs in nearly any single metro. It is almost certainly the wrong target for J&K.

---

## Bottleneck ranking (both scenarios)

1. **Driver location ingestion / geo store** — first to break; scales with online drivers. Sharded Redis GEO by zone. ([Microservices.md](Microservices.md) location-service)
2. **Live-tracking connections** — second; transport resolved as SSE + polling fallback ([ADR-009](ArchitectureDecisionRecord.md)); a dedicated connection tier is only a Scenario-B concern.
3. **Primary Postgres write volume** on `rides`/`ride_state_transitions`/`ride_gps_traces` — partition (Scenario A′), then shard (Scenario B).
4. **Match query fan-out** — CPU on the dispatch path; stateless workers partitioned by zone ([Microservices.md](Microservices.md) dispatch design).
5. **Fare-estimate reads** — mitigated by the Redis config cache ([../09_Backend/Caching.md](../09_Backend/Caching.md)); rarely the limiter.

Kafka, notification, and admin/analytics are **not** early bottlenecks at any realistic Zaroorat scale.

## Scaling triggers (act on these, measured — not preemptive)

| Trigger | Action |
|---|---|
| Location writes > ~50k/s on one Redis node | Shard GEO by zone across nodes |
| `rides` > ~10M rows or trip-history latency regresses | Enable monthly partitioning ([PartitionStrategy.md](../05_Database/PartitionStrategy.md)) |
| `ride_gps_traces` growth threatens primary IOPS | Move traces to a time-series/columnar tier + downsample |
| Live connections per node > tuned limit | Add tracking-tier nodes / adopt managed pub-sub |
| Sustained CPU > 65% on ride/pricing/location | HPA replica bump (already configured, [Kubernetes.md](../10_DevOps/Kubernetes.md)) |
| Multi-region demanded (data residency/latency) | First true re-architecture point — deliberately deferred |

## Load-test targets (feeds LoadTesting.md)

- **Phase 1 gate:** sustain Scenario A′ (≈833 location writes/s, ~2.5 estimates/s, ~800 connections) at NFR-1/NFR-4 latency, with Redis flushed mid-test to prove the DB fallback ([Caching.md](../09_Backend/Caching.md)) holds.
- **Pre–tourist-season:** 2.5× Scenario A′ headroom, per the May 1 deadline.
- **Chaos:** kill a location-service replica and a Redis node under load; dispatch must degrade, not fail (NFR-6).

## Review cadence

Re-run against real `EXPLAIN ANALYZE` and production metrics at the Phase 1→2 gate ([../03_Requirements/NonFunctionalRequirements.md](../03_Requirements/NonFunctionalRequirements.md) review note) — these figures are modelled, not measured.
