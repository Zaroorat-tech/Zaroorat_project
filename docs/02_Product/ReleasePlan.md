# Release Plan

> Status: Reviewed — 2026-07-02

Maps product delivery to the business phases in [Roadmap.md](../00_Project_Overview/Roadmap.md) and milestones in [Milestones.md](../00_Project_Overview/Milestones.md). Where those documents own business/delivery checkpoints, this document owns the release-engineering view: what ships in which release, and what gates promotion to the next one.

## Release 0.x — Internal / Staging (Phase 0–1)

- Iterative internal releases as backend services, Customer app, Driver app, and Admin console reach feature-complete per [MVP.md](MVP.md)
- Gated by staging integration tests, not public availability
- Exit: M1.1–M1.4 in [Milestones.md](../00_Project_Overview/Milestones.md) complete

## Release 1.0 — Srinagar Public Launch (Phase 1)

- Full [MVP.md](MVP.md) feature set, Srinagar zone only
- Cash + UPI payment live
- First taxi union pilot onboarding underway (need not be signed at launch)
- Exit: M1.5 (first real ride) and M1.6 (public launch) complete

## Release 1.1 — Sustainability Hardening (Phase 2)

- Connectivity resilience hardening validated in real low-signal conditions (M2.5)
- Union partnership tooling maturity: support for 2+ signed agreements with differing commission terms
- Payout/reconciliation refinements based on real Srinagar transaction volume
- No major new rider-facing features — this release is about proving unit economics, not expanding scope
- Exit: M2.1–M2.5 complete (break-even, 500 active drivers, connectivity verified)

## Release 2.0 — Tourist Corridor Expansion (Phase 3)

- Fixed-fare tourist route booking (Customer app + Admin config)
- Gulmarg, Pahalgam, Sonamarg zones live
- Hotel/travel-partner booking channel (beta)
- **Hard release-date constraint:** must ship before May 1 of the target year to catch peak tourist season (see [Roadmap.md](../00_Project_Overview/Roadmap.md) seasonality principle) — this is the one release in this plan where the date is fixed and scope flexes, not the reverse
- Exit: M3.1–M3.6 complete

## Release 3.0+ — Beyond Year 1 (Not yet committed)

Directional, to be scoped once Release 2.0 data exists: multi-day tourist packages, cargo/parcel delivery, intercity routes, expanded hotel/travel-partner integration — see [Roadmap.md](../00_Project_Overview/Roadmap.md) Phase 4.

## Release Principles

- **Srinagar releases (1.0, 1.1) are scope-flexible, date-flexible** — correctness and break-even matter more than hitting an arbitrary date.
- **Release 2.0 is date-fixed, scope-flexible** — if something risks the May 1 deadline, cut scope (e.g., launch 2 of 3 tourist corridors) rather than slip the date, given the year-long cost of missing peak season.
- **No release ships without its corresponding [Milestones.md](../00_Project_Overview/Milestones.md) exit criteria met** — this plan does not introduce separate release gates; it sequences the existing milestones into shippable increments.

## Rollback & Risk Reference

Deployment-level rollback strategy lives in [12_Deployment/Rollback.md](../12_Deployment/Rollback.md); business-level risk tracking lives in [01_Business/RiskAnalysis.md](../01_Business/RiskAnalysis.md). This document does not duplicate either.
