# Project Scope

> Status: Reviewed — 2026-07-02

This document defines what Zaroorat V1 will and will not include, so Business, Product, and Engineering share the same boundary. See [Vision.md](Vision.md) for the "why" and [Goals.md](Goals.md) for measurable targets.

## Geographic Scope

| Phase | Region | Timing |
|---|---|---|
| Phase 1 (MVP) | Srinagar city + immediate suburbs | Month 0–3 |
| Phase 2 | Gulmarg, Pahalgam, Sonamarg (tourist corridors) | Month 9–12 |
| Phase 3 (future) | Jammu city, intercity Srinagar–Jammu route, Leh corridor | Year 2+, not yet committed |

Anything outside Jammu & Kashmir is out of scope indefinitely — this is a regional-first product, not a multi-city platform from day one.

## In Scope (V1 / MVP)

**Apps**
- Customer mobile app (React Native): registration/login, book ride, live tracking, fare estimate, in-app payment or cash, trip history, rating, SOS/safety button, live trip sharing
- Driver mobile app (React Native): registration/verification, availability toggle, ride accept/reject, navigation handoff, earnings dashboard, payout history
- Admin web console (React Admin): driver verification queue, live ride monitoring, dispute/complaint handling, pricing configuration per union/zone, payouts, basic analytics

**Ride Types**
- Auto-rickshaw, Sedan, SUV — matching the vehicle categories already used by Kashmir's taxi unions, so the app maps onto the existing market rather than inventing new categories

**Core Ride Flow**
- Point-to-point booking with upfront fare estimate
- Fixed-fare tourist-route booking (e.g., Srinagar–Gulmarg) shown before confirmation
- Cash payment (must-have — cashless adoption is not universal) and at least one digital payment method (UPI)
- Live driver tracking and ETA
- Driver and rider rating after trip completion

**Trust & Safety**
- Driver document verification (license, vehicle registration, background check where available)
- In-trip SOS button and live trip sharing with a contact
- Trip audit trail for dispute resolution

**Operator/Partner Layer**
- Taxi union onboarding flow: unions can register their drivers under a union profile with agreed commission/revenue-share terms
- Admin tools to configure zone-based and union-based pricing floors, respecting existing local fare agreements where required for union cooperation

## Explicitly Out of Scope (V1)

Deferred to later phases or not currently planned — captured here to prevent scope creep, not because they lack value:

- Multi-day/package tourist itineraries and hotel-partner booking API (Goals.md targets this for Year 2)
- Cargo/parcel delivery using idle driver capacity
- Intercity and cross-region routes (Jammu, Leh)
- Rider-facing digital wallet (rely on existing payment gateways/UPI rather than building a wallet + KYC stack from scratch; refunds go back to the original payment method, not stored credit). The driver payout/earnings ledger (see Wallet & Settlement Rules in [BusinessRules.md](../01_Business/BusinessRules.md)) is a separate, in-scope internal mechanism and not a customer-facing wallet product.
- Full offline-first architecture (initial approach is "resilient to poor connectivity," i.e., graceful degradation and retry — not a fully offline-capable app)
- Multi-language support beyond English/Urdu/Kashmiri text basics (localization depth is a post-MVP investment)
- Loyalty/rewards program, including the referral-reward program (see Referral Rules in [BusinessRules.md](../01_Business/BusinessRules.md))
- In-app rider–driver chat (see Chat Rules in [BusinessRules.md](../01_Business/BusinessRules.md)) — V1 relies on masked-number calling and live trip sharing instead
- Expansion outside Jammu & Kashmir

## Key Assumptions

- Taxi unions are willing to formalize partnerships rather than treat Zaroorat as a threat — Business Development validates this before Phase 2 geographic expansion.
- UPI/digital payment adoption is sufficient among target riders to support a hybrid cash+digital model at launch; cash remains supported indefinitely.
- Cellular coverage in Srinagar core is reliable enough for real-time booking; hill-station phases require the connectivity-resilience work called out in Goals.md before launch.
- Vehicle categories and fare structures used by existing unions are the right default categories for the app, rather than a new classification imposed top-down.

## Constraints

- Regulatory: ride-hailing and taxi-permit regulation in Jammu & Kashmir must be confirmed with local transport authorities before Phase 1 launch — to be tracked in [01_Business/BusinessRules.md](../01_Business/BusinessRules.md).
- Seasonal: Phase 2 (tourist corridors) must be live before peak season (May) to matter for that year's revenue — missing this window pushes the benefit a full year.
- Union relations: pricing floors and route rules set by local unions may constrain how much fare flexibility the platform can offer in union-controlled zones.

## Success Criteria for This Scope

V1 is considered successful if, by the end of Month 12: Srinagar is live with break-even unit economics, at least two tourist corridors are live ahead of peak season, and at least two taxi unions are formal revenue-sharing partners (see [Goals.md](Goals.md) for exact targets).
