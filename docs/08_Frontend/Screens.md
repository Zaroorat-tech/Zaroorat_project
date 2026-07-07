# Screens

> Status: Reviewed — 2026-07-02

Full screen inventory per app, mapped to the journeys in [02_Product](../02_Product/) and the [MVP.md](../02_Product/MVP.md) cut line. Composed from [Components.md](Components.md).

## Customer App Screens

| Screen | Journey Reference | MVP? |
|---|---|---|
| Login (Phone OTP) | [CustomerJourney.md](../02_Product/CustomerJourney.md) | Yes |
| Home / Book Ride | Journey A & B | Yes |
| Fare Estimate & Confirm | Journey A & B | Yes |
| Tourist Route Selection | Journey B | Phase 2/3 |
| Driver Matching (waiting state) | Journey A & B | Yes |
| Trip Tracking | Journey A & B | Yes |
| Payment | Journey A & B | Yes |
| Rate Trip | Journey A & B | Yes |
| Trip History | Cross-cutting | Yes |
| SOS Confirmation | Cross-cutting | Yes |
| Profile / Emergency Contact | Cross-cutting | Yes |

## Driver App Screens

| Screen | Journey Reference | MVP? |
|---|---|---|
| Login (Phone OTP) | [DriverJourney.md](../02_Product/DriverJourney.md) Onboarding | Yes |
| Document Submission | Onboarding | Yes |
| Verification Status | Onboarding | Yes |
| Home / Availability Toggle | Daily Operating | Yes |
| Incoming Ride Request | Daily Operating | Yes |
| Active Trip (navigate/status) | Daily Operating | Yes |
| Earnings Dashboard | Earnings & Payout | Yes |
| Payout History | Earnings & Payout | Yes |
| SOS Confirmation | Safety | Yes |
| Rate Rider | Daily Operating | Yes |

## Admin Console Screens (React Admin Resources)

| Screen | Journey Reference | MVP? |
|---|---|---|
| Driver Verification Queue | [AdminJourney.md](../02_Product/AdminJourney.md) | Yes |
| Live Ride Map | Live Ride Monitoring | Yes |
| Dispute Queue & Resolution | Dispute Handling | Yes |
| Zone & Pricing Configuration | Pricing & Zone Config | Yes |
| Union/Partner Management | Union & Partner Management | Yes |
| Payout & Reconciliation | Payout & Reconciliation | Yes |
| Analytics Dashboard | Analytics | Yes |
| Fixed-Fare Route Configuration | Pricing & Zone Config | Phase 2/3 |

## Screen-Level Connectivity Requirements

Every screen involving an active trip (Trip Tracking, Active Trip, SOS Confirmation) must render a usable state even with zero network response, showing last-known cached data plus a connectivity indicator ([Components.md](Components.md) `ConnectivityBanner`) rather than a blank/frozen screen — directly implements NFR-6/NFR-17 at the screen level.

## Empty & Error States

Each screen above must define its empty state (e.g., "No trip history yet") and error state (mapped from [06_APIs/ErrorCodes.md](../06_APIs/ErrorCodes.md) via `ErrorState` component) before implementation begins — tracked as part of screen-level design handoff, not left to be improvised during development.

## Related

- [Navigation.md](Navigation.md) — how these screens connect
- [02_Product/MVP.md](../02_Product/MVP.md) — authoritative MVP cut line
