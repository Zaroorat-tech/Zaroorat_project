# Product Requirements Document (PRD)

> Status: Reviewed — 2026-07-02

This PRD translates the business requirements in [01_Business/BRD.md](../01_Business/BRD.md) into a concrete product definition. It is the umbrella document for this folder — feature-level detail lives in [FeatureList.md](FeatureList.md), module boundaries in [Modules.md](Modules.md), user flows in the *Journey docs, and delivery sequencing in [ReleasePlan.md](ReleasePlan.md) / [MVP.md](MVP.md).

## 1. Product Summary

Zaroorat is a three-sided marketplace product: a **Customer app** (riders), a **Driver app** (driver-partners), and an **Admin console** (Zaroorat operations + eventually union/partner staff), connected by a shared backend. The product must work reliably in Srinagar's urban network conditions and degrade gracefully in hill-station low-connectivity conditions (see [Vision.md](../00_Project_Overview/Vision.md)).

## 2. Product Goals

Directly inherited from [Goals.md](../00_Project_Overview/Goals.md) Product Goals table — repeated here for traceability:

- 95th percentile driver-match time under 3 minutes (Srinagar core)
- 100% of tourist-corridor rides show fixed upfront fare before confirmation
- Core booking flow functions on 2G/3G and recovers from drops
- New driver onboarding to first completed ride under 48 hours
- 90%+ of rides use live trip-sharing; SOS acknowledged under 60 seconds

## 3. Users & Personas

See [Vision.md](../00_Project_Overview/Vision.md) Section "Who Are the Users?" for the full stakeholder table. Product-relevant personas with dedicated journeys in this folder:

- **Rider (Local)** → [CustomerJourney.md](CustomerJourney.md)
- **Rider (Tourist)** → [CustomerJourney.md](CustomerJourney.md) (tourist-specific flow variant)
- **Driver-Partner** → [DriverJourney.md](DriverJourney.md)
- **Admin/Ops User** → [AdminJourney.md](AdminJourney.md)

## 4. Product Scope

Full detail in [00_Project_Overview/ProjectScope.md](../00_Project_Overview/ProjectScope.md) and [MVP.md](MVP.md). Summary: three apps (Customer, Driver, Admin), three ride types (Auto-rickshaw, Sedan, SUV), cash + UPI payment, upfront/fixed fares, driver verification, SOS + live trip sharing, taxi union onboarding support — all scoped to Srinagar first, tourist corridors second.

## 5. Feature Overview

Full feature-by-feature detail with priority (Must/Should/Could) lives in [FeatureList.md](FeatureList.md). Top-level groupings:

1. Rider booking & tracking
2. Driver operations (availability, trip management, earnings)
3. Trust & safety (verification, SOS, trip sharing, ratings)
4. Admin & operations (verification queue, monitoring, disputes, pricing config)
5. Payments (cash, UPI, commission/payout reconciliation)
6. Partner layer (taxi union driver management, zone/fare-floor config)

## 6. System Modules

Module boundaries (how the above features map onto services/apps) are defined in [Modules.md](Modules.md), which is the bridge into [04_Architecture](../04_Architecture/).

## 7. Non-Functional Requirements (Product-Facing Summary)

Full detail in [03_Requirements/NonFunctionalRequirements.md](../03_Requirements/NonFunctionalRequirements.md). Product-critical constraints to design against from day one: booking flow must tolerate 2G/3G and connection drops; SOS must queue-and-send under degraded connectivity (BR-13); all rider-facing fares must be shown before confirmation (BR-1).

## 8. Out of Scope

Mirrors [ProjectScope.md](../00_Project_Overview/ProjectScope.md): multi-day package itineraries, cargo/parcel delivery, intercity routes, in-house wallet, full offline-first architecture, loyalty/rewards, expansion outside J&K.

## 9. Release Strategy

See [ReleasePlan.md](ReleasePlan.md) for phased delivery aligned to [Roadmap.md](../00_Project_Overview/Roadmap.md), and [MVP.md](MVP.md) for the precise MVP cut line.

## 10. Open Product Questions

- Exact ride-matching algorithm behavior when no driver is available within target match time (queue, expand radius, or fail gracefully?) — to be resolved in [04_Architecture/HLD.md](../04_Architecture/HLD.md).
- Rating/reputation thresholds that trigger driver review or deactivation — to be defined jointly with [07_Security](../07_Security/) and Trust & Safety.
