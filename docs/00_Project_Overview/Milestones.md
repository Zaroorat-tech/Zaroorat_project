# Milestones

> Status: Reviewed — 2026-07-02

Concrete, checkable delivery checkpoints. Where [Roadmap.md](Roadmap.md) describes phases and [Goals.md](Goals.md) describes targets, this document is the checklist: each milestone has a definition of done. Dates are relative to project start (M0) until a kickoff date is fixed.

## M0 — Documentation Foundation

| # | Milestone | Definition of Done |
|---|---|---|
| M0.1 | Docs structure scaffolded | `docs/` tree matches the agreed 14-folder structure |
| M0.2 | Vision & Scope drafted | Vision, Goals, ProjectScope, README, Roadmap, Milestones, Glossary all at "Draft v1" |
| M0.3 | BRD complete | 01_Business/BRD.md reviewed and signed off by business stakeholder |
| M0.4 | PRD complete | 02_Product/PRD.md covers all V1 features from ProjectScope.md |
| M0.5 | Requirements complete | Functional + Non-Functional Requirements reviewed against PRD |
| M0.6 | Architecture complete | HLD, LLD, DDD, ERD, and core API specs at "Reviewed" status |

**Gate:** Phase 1 engineering does not start until M0.6 is done.

## M1 — Srinagar MVP Build

| # | Milestone | Definition of Done |
|---|---|---|
| M1.1 | Backend core services live in staging | Auth, ride booking, driver matching, payments (cash+UPI) deployed and passing integration tests |
| M1.2 | Customer app MVP | Booking, tracking, fare estimate, payment, rating, SOS functional end-to-end on staging |
| M1.3 | Driver app MVP | Onboarding, verification, accept/reject, navigation handoff, earnings functional end-to-end |
| M1.4 | Admin console MVP | Driver verification queue, live ride monitoring, dispute handling, pricing config functional |
| M1.5 | First real ride completed | One real, paid ride completed end-to-end in Srinagar outside of test data |
| M1.6 | Public launch in Srinagar | App available to the public; marketing/driver-recruitment underway |

## M2 — Sustainability Checkpoint

| # | Milestone | Definition of Done |
|---|---|---|
| M2.1 | First union pilot signed | At least 1 taxi union has drivers onboarded under a pilot revenue-share agreement |
| M2.2 | Second union pilot signed | 2+ unions under formal or pilot agreements |
| M2.3 | 500 active drivers | 500 drivers completing at least 1 ride/week, sustained over a rolling 4-week window |
| M2.4 | Break-even unit economics | Average contribution margin per ride ≥ 0 over a rolling 30-day window |
| M2.5 | Connectivity resilience verified | Booking flow tested and passing in real low-signal conditions (2G/3G, intermittent drops) in at least one hill-station pilot location |

## M3 — Tourist Corridor Launch

| # | Milestone | Definition of Done |
|---|---|---|
| M3.1 | Fixed-fare tourist routing live | Upfront fixed fares shown for defined Srinagar↔Gulmarg/Pahalgam/Sonamarg routes |
| M3.2 | Gulmarg live | Bookings processing in Gulmarg, with at least 1 local union relationship initiated |
| M3.3 | Pahalgam live | Bookings processing in Pahalgam, with at least 1 local union relationship initiated |
| M3.4 | Sonamarg live | Bookings processing in Sonamarg, with at least 1 local union relationship initiated |
| M3.5 | Hotel/travel-partner beta | At least 3 hotels or travel agents routing guest bookings through Zaroorat |
| M3.6 | Live before peak season | All of M3.1–M3.4 complete before May 1 of the target year |

**Gate:** M3.6 is a hard deadline — see [Roadmap.md](Roadmap.md) seasonality principle. Slipping past May 1 defers the benefit a full year.

## Tracking

This file should be updated as milestones complete — check the box, note the actual completion date, and link the relevant PR/deploy/agreement where applicable. Milestones are not renumbered once published; if scope changes, add a new milestone rather than editing history.
