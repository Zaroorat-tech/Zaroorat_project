# Load Testing

> Status: Reviewed — 2026-07-02

Verifies the system holds up under realistic and peak traffic volume — most critically, ahead of the hard May 1 tourist-season deadline in [00_Project_Overview/Roadmap.md](../00_Project_Overview/Roadmap.md) Phase 3, where a capacity failure would have an outsized business cost (a full year's delay per the Roadmap's own framing).

## Load Scenarios

| Scenario | Purpose | Timing |
|---|---|---|
| Srinagar steady-state | Validate day-to-day Phase 1-2 load handling | Before Phase 1 public launch |
| Srinagar peak-hour burst | Simulate morning/evening commute booking spikes | Before Phase 1 public launch |
| Tourist-season peak (all 3 corridors + Srinagar) | Simulate combined Phase 3 load, the highest-stakes scenario | Before the May 1 deadline, with enough lead time to act on findings |
| Union onboarding batch | Simulate a large batch of drivers being onboarded/verified at once (a realistic Business Development outcome per [01_Business/BusinessWorkflow.md](../01_Business/BusinessWorkflow.md)) | Before Phase 2 |
| Payout Run at scale | Simulate a full payout cycle across the target driver base (500+, per [00_Project_Overview/Goals.md](../00_Project_Overview/Goals.md)) | Before Phase 2 |
| **Driver-location ingest storm** *(added 2026-07-03)* | Sustain the highest-write-volume path — all online drivers pinging at BR-64 cadence (the dominant load per [04_Architecture/CapacityModel.md](../04_Architecture/CapacityModel.md), *not* booking). Targets: ~833 writes/s Phase 1→2 gate, 2.5× before tourist season | Before Phase 1 launch, re-run before May 1 |

## What Gets Load Tested

- **ride-service / pricing-service:** the booking and matching hot path, since these carry the tightest NFR-1/NFR-3/NFR-4 latency budgets under load, not just at rest.
- **location-service (+ Redis GEO):** the highest-write-volume path in the platform ([04_Architecture/CapacityModel.md](../04_Architecture/CapacityModel.md)); dispatch `GEOSEARCH` latency must hold while ingest is saturated.
- **payments-service Payout Run:** per [09_Backend/BackgroundJobs.md](../09_Backend/BackgroundJobs.md) "highest-stakes job" — a payout run that times out or partially fails at scale is a direct driver-trust and Finance problem, not just a performance nuisance.
- **API Gateway / infrastructure autoscaling:** validates the Horizontal Pod Autoscaler configuration in [10_DevOps/Kubernetes.md](../10_DevOps/Kubernetes.md) actually scales ride-service/pricing-service/location-service fast enough to absorb a real traffic ramp, not just in theory.

## Resilience / Chaos Under Load *(added 2026-07-03)*

Load tests are paired with failure injection, since a system that holds at peak but collapses on a single node loss hasn't proven NFR-6:

- Kill a **location-service replica and a Redis node** mid-load — dispatch must fall back to the PostGIS `ST_DWithin` path ([04_Architecture/LLD.md](../04_Architecture/LLD.md)) and *degrade*, not fail.
- Flush the **pricing config cache** under load — fare calc falls back to DB reads ([09_Backend/Caching.md](../09_Backend/Caching.md)) while staying within a relaxed NFR-4.
- Kill the **outbox relay** mid-load, then restore — assert no domain event is lost and none is double-*applied* (idempotent consumers), validating the [04_Architecture/EventArchitecture.md](../04_Architecture/EventArchitecture.md) guarantee at volume.

## Success Criteria

Load tests pass if NFR targets ([03_Requirements/NonFunctionalRequirements.md](../03_Requirements/NonFunctionalRequirements.md)) hold at projected peak volume — specifically NFR-1 (booking confirmation), NFR-3 (match time), and NFR-5 (99.9% uptime) under sustained tourist-season-equivalent load, not just burst tolerance.

## Failure Response

If Phase 3 load testing reveals the system cannot handle projected tourist-season volume, per [02_Product/ReleasePlan.md](../02_Product/ReleasePlan.md) Release Principles ("Release 2.0 is date-fixed, scope-flexible"), the response is to cut scope (e.g., stagger the 3 tourist corridors' launch, or throttle marketing spend to control ramp rate) rather than slip the May 1 date or ship without addressing a known capacity gap.

## Load Generation Approach

Synthetic load generated against Staging (never Production) using realistic traffic shape derived from [01_Business/CompetitorResearch.md](../01_Business/CompetitorResearch.md) demand patterns (weekend/Friday-Sunday peaks, seasonal uplift) rather than uniform synthetic traffic, so results reflect Kashmir's actual booking rhythm.

## Related

- [PerformanceTesting.md](PerformanceTesting.md) — latency correctness at normal volume
- [10_DevOps/Kubernetes.md](../10_DevOps/Kubernetes.md) — the autoscaling this validates
- [00_Project_Overview/Roadmap.md](../00_Project_Overview/Roadmap.md) — the May 1 deadline this testing protects
