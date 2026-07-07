# Feature List

> Status: Reviewed — 2026-07-02

Priority: **Must** = MVP-blocking (see [MVP.md](MVP.md)), **Should** = important but not launch-blocking, **Could** = nice-to-have / candidate for later phases.

## Customer App

| Feature | Priority | Notes |
|---|---|---|
| Registration / login (phone OTP) | Must | Primary auth method given payment/identity norms |
| Book ride (set pickup/drop, choose ride type) | Must | Auto-rickshaw / Sedan / SUV per [01_Business/PricingModel.md](../01_Business/PricingModel.md) |
| Upfront fare estimate | Must | BR-1, non-negotiable per [BusinessRules.md](../01_Business/BusinessRules.md) |
| Fixed-fare tourist route selection | Should | Required before Phase 3 tourist-corridor launch, not Srinagar MVP |
| Live driver tracking & ETA | Must | |
| In-app cash payment confirmation | Must | BR-6 |
| UPI payment | Must | |
| Trip history | Should | |
| Rate driver / trip | Must | Feeds driver reputation, see [DriverJourney.md](DriverJourney.md) |
| SOS button | Must | BR-13, safety-critical |
| Live trip sharing with contact | Must | |
| Cancel ride (pre/post driver assignment) | Must | |
| Push notifications (driver assigned, arriving, etc.) | Should | |
| Multi-stop trip | Could | Post-MVP |
| Scheduled/advance booking | Could | Post-MVP |
| In-app support/help chat | Could | Manual support channel acceptable for MVP |

## Driver App

| Feature | Priority | Notes |
|---|---|---|
| Registration + document upload | Must | License, vehicle registration, photo |
| Verification status tracking | Must | Reflects Admin queue state |
| Availability toggle (online/offline) | Must | |
| Ride request accept/reject | Must | |
| Navigation handoff (external maps app) | Must | Not building in-house turn-by-turn for MVP |
| Trip status updates (arrived, started, completed) | Must | |
| Earnings dashboard | Must | Per [01_Business/CommissionModel.md](../01_Business/CommissionModel.md) |
| Payout history | Should | |
| Union affiliation display | Should | Reflects BR-12 attribution |
| In-app cash-vs-digital ride indicator | Must | Needed for commission reconciliation, BR-7 |
| Rate rider | Should | |
| Driver-side SOS | Must | Mirrors rider SOS |

## Admin Console

| Feature | Priority | Notes |
|---|---|---|
| Driver verification queue | Must | Gate for BR-11 |
| Live ride monitoring map | Must | |
| Dispute/complaint handling | Must | Per [01_Business/BusinessWorkflow.md](../01_Business/BusinessWorkflow.md) Section 5 |
| Zone & pricing configuration | Must | Base fare, distance rate, fare floor per zone (BR-2, BR-9) |
| Fixed-fare tourist route configuration | Should | Required before Phase 3 |
| Union/partner management (agreements, commission terms) | Must | Reflects [CommissionModel.md](../01_Business/CommissionModel.md) |
| Payout/reconciliation view | Must | |
| Basic analytics (rides, GBV, active drivers) | Must | Feeds KPIs in [BRD.md](../01_Business/BRD.md) |
| Role-based access control | Must | See [07_Security/RBAC.md](../07_Security/RBAC.md) |
| Audit log viewer | Should | Supports BR-14 |
| Advanced analytics/BI dashboards | Could | Post-MVP |

## Cross-Cutting

| Feature | Priority | Notes |
|---|---|---|
| Offline-tolerant booking flow (retry/recovery on 2G/3G) | Must | Core differentiator, see [Goals.md](../00_Project_Overview/Goals.md) |
| Multi-language (English baseline) | Must | Deeper localization is Could, per [ProjectScope.md](../00_Project_Overview/ProjectScope.md) |
| Ratings/reputation system | Must | Shared between customer and driver apps |

## Explicitly Excluded (see [ProjectScope.md](../00_Project_Overview/ProjectScope.md))

Multi-day package booking, cargo/parcel delivery, intercity routing, in-house payment wallet, loyalty/rewards program, full offline-first architecture.
