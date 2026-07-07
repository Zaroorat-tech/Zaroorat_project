# Performance Testing

> Status: Reviewed — 2026-07-02

Verifies the latency targets in [03_Requirements/NonFunctionalRequirements.md](../03_Requirements/NonFunctionalRequirements.md) are actually met, not just assumed — distinct from [LoadTesting.md](LoadTesting.md), which verifies behavior *under volume*; this document verifies behavior *at normal volume, measured precisely*.

## Targets Under Test

| NFR | Target | Test Approach |
|---|---|---|
| NFR-1 | Booking confirmation < 2s | End-to-end timed request against staging, real network conditions (not localhost) |
| NFR-2 | Live location update cadence, 1s | Measure actual update interval delivered to a test client over a sustained trip simulation |
| NFR-3 | 95th percentile match time < 3 min (Srinagar core) | Simulated dispatch scenarios with realistic driver density, measured over many trials, not a single run |
| NFR-4 | Fare calculation < 500ms server-side | Isolated pricing-service benchmark, cache-hit and cache-miss paths measured separately (see [09_Backend/Caching.md](../09_Backend/Caching.md)) |

## Low-End Device Testing (NFR-15, 08_Frontend/Performance.md)

Client-side performance (app startup, screen transition, booking-flow render time) is measured on a defined low-end device tier, not simulators or high-end test phones — matches [08_Frontend/Performance.md](../08_Frontend/Performance.md) "Device Target." A performance budget that only passes on a flagship device is not considered passing.

## Network Condition Simulation

Given the connectivity-resilience requirements running through this entire project (NFR-6, NFR-17), performance testing explicitly includes simulated 2G/3G and intermittent-drop conditions, not just ideal WiFi/4G — using network-throttling tools in the test harness to approximate real Kashmir hill-station conditions rather than only validating the happy path.

## Fare Calculation Benchmark Detail

Given NFR-4's tight sub-500ms budget and the correctness-over-speed caching decisions in [09_Backend/Caching.md](../09_Backend/Caching.md) (fares themselves are never cached), this benchmark specifically validates that the zone-config cache hit path stays fast even though the fare calculation and floor/adjustment logic runs fresh on every request.

## Regression Prevention

Performance tests run in Staging as part of [10_DevOps/CI-CD.md](../10_DevOps/CI-CD.md) pre-production validation, with results tracked over time (not just pass/fail against the target) — a gradual latency regression that stays under the NFR threshold today but trends upward is a signal worth catching before it crosses the line, especially ahead of the Phase 3 tourist-season traffic increase.

## When Targets Are Missed

Per [03_Requirements/NonFunctionalRequirements.md](../03_Requirements/NonFunctionalRequirements.md) "Review Note," NFR-3 (match time) and NFR-5 (uptime) are flagged as likely needing revision once real Srinagar data exists — performance testing results at the Phase 1→2 gate ([00_Project_Overview/Milestones.md](../00_Project_Overview/Milestones.md)) should directly inform whether those targets get revised, not just whether the code "passes."

## Related

- [LoadTesting.md](LoadTesting.md) — behavior under volume, the complementary concern
- [08_Frontend/Performance.md](../08_Frontend/Performance.md) — client-side performance techniques this validates
