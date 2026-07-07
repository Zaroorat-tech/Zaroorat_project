# Roadmap

> Status: Reviewed — 2026-07-02

This is the phase-level roadmap across documentation, product, and market expansion. For measurable targets behind each phase, see [Goals.md](Goals.md). For dated, concrete delivery checkpoints, see [Milestones.md](Milestones.md).

## Phase 0 — Documentation & Design Foundation (Current)

**Goal:** Settle vision, requirements, and architecture before writing product code, so engineering builds against decisions rather than assumptions.

- [x] `docs/` structure scaffolded
- [x] Vision, Goals, Scope drafted
- [ ] BRD, PRD, Functional/Non-Functional Requirements
- [ ] DDD, HLD, LLD
- [ ] Database design & ERD
- [ ] API specifications (OpenAPI)
- [ ] Security architecture

No product engineering starts in earnest until HLD + Database Design + core API specs are at least "Reviewed" status — this is the gate between Phase 0 and Phase 1.

## Phase 1 — Srinagar MVP (Target: Month 0–3 of build)

**Goal:** Prove the core loop works in the one market we understand best: Srinagar city.

- Customer app, driver app, admin console (V1 scope per [ProjectScope.md](ProjectScope.md))
- Auto-rickshaw, Sedan, SUV ride types with upfront fare estimates
- Cash + UPI payment
- Driver verification and onboarding flow
- Core safety features: SOS, live trip sharing
- First taxi union conversations and pilot agreements

**Exit criteria:** App live and processing real rides in Srinagar with at least one taxi union piloting driver onboarding.

## Phase 2 — Break-even & Union Partnerships (Target: Month 3–9)

**Goal:** Move from "live" to "sustainable" in Srinagar before spending on geographic expansion.

- Formalize 2+ taxi union revenue-share partnerships
- Reach positive contribution margin per ride
- Harden connectivity resilience (2G/3G tolerance, retry/recovery) ahead of hill-station launch
- Expand driver base past 500 active drivers

**Exit criteria:** Srinagar operation is break-even and connectivity-resilience work is verified in low-signal conditions.

## Phase 3 — Tourist Corridor Expansion (Target: Month 9–12, before peak season)

**Goal:** Launch in Gulmarg, Pahalgam, and Sonamarg ahead of the May–October tourist season — missing this window costs a full year of tourist revenue.

- Fixed-fare tourist-route booking live
- Hotel/travel-partner booking channel in beta
- Union partnerships extended to tourist-corridor unions

**Exit criteria:** All three tourist corridors live and taking bookings before May of the target year.

## Phase 4 — Beyond Year 1 (Not yet committed)

Directional only — to be scoped properly once Phase 3 data exists:

- Intercity routes (Srinagar–Jammu, Srinagar–Leh)
- Multi-day tourist package itineraries
- Cargo/parcel delivery using idle winter driver capacity
- Broader hotel/travel-partner integration as a distinct revenue line

## Roadmap Principles

- **Docs precede build** for any phase that changes the core domain model or architecture; small feature work doesn't need to wait on doc perfection.
- **Season is a hard deadline.** Phase 3 must land before May of its target year — this roadmap treats seasonality as a fixed constraint, not a soft target.
- **Union relationships gate expansion.** We don't enter a new tourist corridor without at least initiating union conversations there — see [Vision.md](Vision.md) guiding principles.
