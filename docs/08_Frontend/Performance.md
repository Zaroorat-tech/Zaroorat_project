# Performance

> Status: Reviewed — 2026-07-02

Frontend performance targets and techniques, implementing NFR-1, NFR-2, NFR-15, NFR-17 from [03_Requirements/NonFunctionalRequirements.md](../03_Requirements/NonFunctionalRequirements.md) at the client level.

## Device Target

Per NFR-15: the app must perform acceptably on **low-end Android devices** representative of the target market, not just flagship devices used by the development team. Performance testing (see [11_Testing/PerformanceTesting.md](../11_Testing/PerformanceTesting.md)) must include a low-end device tier, not simulator-only validation.

## Bundle Size & Startup Time

- Minimize JS bundle size (code-splitting where React Native tooling supports it) — startup time matters disproportionately for a rider standing outside trying to book a ride quickly.
- Defer loading of non-critical screens/assets (e.g., Trip History, Profile) until after the Home/Book Ride screen is interactive.

## Network Efficiency (Directly Serves Connectivity Resilience)

- API responses kept minimal — e.g., `GET /rides/{ride_id}` returns only what the Trip Tracking screen needs, not an over-fetched full object graph, to reduce payload size on constrained 2G/3G links (NFR-17).
- Live location updates (FR-14) stream over **SSE** (polling fallback on degraded networks) with a lightweight delta payload, not full ride object re-fetches, to hit the 1-second cadence target (NFR-2) without excessive bandwidth use — transport per [04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md) ADR-009.
- Images (driver photos, etc.) are served at appropriately compressed resolutions for mobile, not full-resolution originals.

## Rendering Performance

- `DriverTrackingMap` ([Components.md](Components.md)) throttles map re-renders to match the actual location-update cadence (NFR-2), not re-rendering on every frame.
- Lists (Trip History, Verification Queue in Admin console) use virtualization for long lists rather than rendering full datasets.

## Perceived Performance Under Poor Connectivity

Given NFR-6/NFR-17, perceived performance matters as much as raw performance: cached/last-known data renders immediately (e.g., last known driver location) while a fresh fetch is in flight, paired with the `ConnectivityBanner` ([Components.md](Components.md)) so the rider understands they're seeing potentially stale data rather than assuming the app is frozen.

## Booking Flow Latency Budget

Directly targets NFR-1 (sub-2-second booking confirmation): the client-side portion of this budget (render + local validation, excluding network round-trip) should be a small fraction of the 2 seconds, leaving headroom for network latency — measured and enforced via performance testing, not assumed.

## Admin Console Performance

Lower bar than the mobile apps (used on office/desk connections, not hill-station mobile networks) but the `LiveRideMap` ([Components.md](Components.md)) still needs to handle real-time updates for potentially hundreds of concurrent rides without degrading — virtualized/clustered map rendering rather than one marker-render-cycle per ride per update.

## Monitoring

Real-user performance monitoring (app startup time, screen transition time, API latency as observed client-side) should be instrumented from Phase 1 launch — see [12_Deployment/Monitoring.md](../12_Deployment/Monitoring.md) — so performance regressions are caught from real Srinagar network conditions, not just synthetic testing.
