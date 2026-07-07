# Non-Functional Requirements

> Status: Reviewed — 2026-07-02

Numbered (NFR-x). Targets are calibrated to Zaroorat's actual operating environment (regional network variability, Srinagar-then-hill-station rollout) rather than copied from enterprise-scale platform defaults — see [00_Project_Overview/Goals.md](../00_Project_Overview/Goals.md) Platform Goals for the source of these numbers.

## Performance

- **NFR-1** — Ride booking confirmation shall complete in under 2 seconds under normal connectivity (4G/WiFi).
- **NFR-2** — Live location updates for an active trip shall render at a 1-second UI cadence under normal connectivity, via client-side interpolation between underlying driver location pings (which report every 2–5 seconds per [01_Business/BusinessRules.md](../01_Business/BusinessRules.md) BR-64) — this target governs rider-facing display smoothness, not the driver device's GPS reporting interval, so it doesn't conflict with BR-64. Degrades gracefully (not failing) under constrained bandwidth.
- **NFR-3** — 95th percentile driver-match time shall be under 3 minutes in the Srinagar core zone.
- **NFR-4** — Fare calculation (including zone/fare-floor/seasonal logic) shall return in under 500ms server-side.

## Availability & Reliability

- **NFR-5** — The platform shall target 99.9% uptime (deliberately relaxed from a 99.99% enterprise default, given regional infrastructure variability — revisit once real operating data exists).
- **NFR-6** — The booking flow shall tolerate transient network failure (2G/3G drops) and recover without data loss or requiring the user to restart the flow (supports FR-39).
- **NFR-7** — SOS alerts shall be queued locally and guaranteed delivery on reconnection if triggered while offline (supports FR-32); target acknowledgment time under 60 seconds once connectivity is available.

## Scalability

- **NFR-8** — The architecture shall scale horizontally from single-city (Srinagar) load to multi-zone (Jammu & Kashmir-wide, per [Roadmap.md](../00_Project_Overview/Roadmap.md) Phase 3+) without requiring a rewrite — see [04_Architecture/HLD.md](../04_Architecture/HLD.md).
- **NFR-9** — The pricing and zone configuration system shall support an arbitrary number of zones and union agreements without schema changes (supports [01_Business/BusinessRules.md](../01_Business/BusinessRules.md) BR-9).

> Concrete throughput/connection/storage budgets these targets imply — and where the current architecture holds vs. would need a re-architecture — are worked out in [04_Architecture/CapacityModel.md](../04_Architecture/CapacityModel.md).

## Security

- **NFR-10** — Data at rest shall be encrypted using AES-256.
- **NFR-11** — Data in transit shall use TLS 1.2 or higher.
- **NFR-12** — All administrative actions affecting money (payouts, pricing config, dispute resolution) shall be logged in an immutable audit trail (supports BR-14; see [07_Security/AuditLogs.md](../07_Security/AuditLogs.md)).
- **NFR-13** — Authentication shall use short-lived access tokens with refresh tokens, per [07_Security/JWT.md](../07_Security/JWT.md) and [RefreshTokens.md](../07_Security/RefreshTokens.md).

## Usability & Accessibility

- **NFR-14** — Core booking and safety flows (book ride, SOS, trip sharing) shall be usable by a first-time user without onboarding/tutorial, given low assumed tech familiarity among some driver-partners (see [02_Product/DriverJourney.md](../02_Product/DriverJourney.md)).
- **NFR-15** — The app shall function on low-end Android devices representative of the target market, not just flagship devices.
- **NFR-16** — English is the baseline language for V1; deeper Urdu/Kashmiri localization is a post-MVP investment (see [00_Project_Overview/ProjectScope.md](../00_Project_Overview/ProjectScope.md)).

## Connectivity & Network Resilience

- **NFR-17** — Critical data (fare display, driver location, SOS, trip status) shall be prioritized over non-critical data under constrained bandwidth (supports FR-40).
- **NFR-18** — The system shall provide an SMS fallback path for critical notifications (e.g., ride confirmation, driver arrival) when push notification delivery cannot be confirmed, particularly in hill-station zones with unreliable data connectivity.

## Maintainability

- **NFR-19** — Services shall be independently deployable per the module boundaries in [02_Product/Modules.md](../02_Product/Modules.md), avoiding a single monolithic deploy that blocks fast iteration on pricing/zone configuration.
- **NFR-20** — All fare and commission logic (BR-1 through BR-10) shall be covered by automated tests before any pricing-related deploy — see [11_Testing/TestingStrategy.md](../11_Testing/TestingStrategy.md).

## Compliance

- **NFR-21** — The platform shall comply with applicable Jammu & Kashmir transport/ride-hailing regulations in every zone it operates in (BR-15) before going live in that zone.
- **NFR-22** — Payment handling shall comply with applicable Indian payment/data-protection regulations (see [07_Security/PCI.md](../07_Security/PCI.md)).

## Review Note

NFR-5 (99.9% uptime) and NFR-3 (3-minute match time) are the two targets most likely to need revision once real Srinagar operating data exists — flagged for review at the Phase 1→2 gate (see [00_Project_Overview/Milestones.md](../00_Project_Overview/Milestones.md)).
