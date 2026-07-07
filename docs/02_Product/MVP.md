# MVP

> Status: Reviewed — 2026-07-02

The precise cut line for Phase 1 (Srinagar launch). Where [ProjectScope.md](../00_Project_Overview/ProjectScope.md) defines V1 scope at a project level and [FeatureList.md](FeatureList.md) prioritizes every feature, this document is the single source of truth for "what must be true to launch."

## MVP Definition

Zaroorat MVP is live when a rider in Srinagar can open the app, book an Auto-rickshaw/Sedan/SUV ride with an upfront fare, get matched to a verified driver within a reasonable time, complete the trip safely (SOS + trip sharing available), pay by cash or UPI, and rate the trip — and a driver can go through the same loop from the supply side, with Zaroorat correctly collecting its commission regardless of payment method.

## MVP Feature Cut (all = "Must" in [FeatureList.md](FeatureList.md))

**Customer App**
- Phone OTP login
- Book ride (pickup/drop, ride type selection)
- Upfront fare estimate (BR-1)
- Live driver tracking & ETA
- Cash payment confirmation + UPI payment
- Rate driver/trip
- SOS button (BR-13)
- Live trip sharing
- Cancel ride

**Driver App**
- Registration + document upload
- Verification status tracking
- Availability toggle
- Ride accept/reject
- Navigation handoff
- Trip status updates
- Earnings dashboard
- Cash-vs-digital ride indicator (BR-7 support)
- Driver SOS

**Admin Console**
- Driver verification queue
- Live ride monitoring
- Dispute/complaint handling
- Zone & pricing configuration (Srinagar zone only at MVP)
- Union/partner management (basic — profile + commission terms, even if only 1–2 unions at launch)
- Payout/reconciliation view
- Basic analytics
- RBAC

**Cross-Cutting**
- Offline-tolerant booking flow (2G/3G resilience)
- Ratings/reputation system

## Explicitly NOT in MVP

Deferred to Phase 2/3 per [Roadmap.md](../00_Project_Overview/Roadmap.md), even though they're listed as "Must"/"Should" for later phases in [FeatureList.md](FeatureList.md):

- Fixed-fare tourist route booking (needed for Phase 3, not Srinagar-only MVP)
- Tourist-corridor zone configuration
- Hotel/travel-partner booking channel
- Multi-stop trips, scheduled booking, advanced analytics
- Any "Could" priority feature in [FeatureList.md](FeatureList.md)

## MVP Success Criteria

Matches [00_Project_Overview/Milestones.md](../00_Project_Overview/Milestones.md) M1 checkpoints:

1. Backend core services live in staging and passing integration tests
2. Customer app, Driver app, Admin console each functional end-to-end on staging
3. One real, paid ride completed end-to-end in Srinagar outside test data
4. Public launch in Srinagar

## Relationship to Business Break-even

MVP scope is deliberately narrow enough to launch fast, but must include everything required for the commission/payout mechanics in [01_Business/CommissionModel.md](../01_Business/CommissionModel.md) and [RevenueModel.md](../01_Business/RevenueModel.md) to work correctly from day one — cutting payment/commission correctness to "V2" would undermine the Month 9 break-even target in [Goals.md](../00_Project_Overview/Goals.md).

## Change Control

Any addition to this MVP list after Phase 0 documentation is "Reviewed" requires an explicit trade-off discussion (what gets cut or what the launch-date impact is) — this list is a commitment device, not a wishlist.
