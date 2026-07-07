# Navigation

> Status: Reviewed — 2026-07-02

Navigation structure connecting the screens in [Screens.md](Screens.md). Uses React Navigation (standard for React Native) for Customer/Driver apps; React Admin's built-in resource-based routing for the Admin console.

## Customer App Navigation

```
AuthStack (unauthenticated)
  └── Login (Phone OTP)

MainStack (authenticated)
  ├── TabNavigator
  │     ├── Home (Book Ride)
  │     ├── Trip History
  │     └── Profile
  ├── BookingFlow (modal/stack, pushed from Home)
  │     ├── Fare Estimate & Confirm
  │     ├── Tourist Route Selection (Phase 2/3, alternate entry)
  │     ├── Driver Matching (waiting)
  │     ├── Trip Tracking
  │     ├── Payment
  │     └── Rate Trip
  └── SOSConfirmation (always accessible overlay, not a stack screen — see below)
```

**SOS is not a stack-navigated screen.** Per BR-13/NFR-14 and [Components.md](Components.md) `SOSButton`, SOS must be reachable without navigation from any point during an active trip — implemented as a persistent overlay/modal triggerable from `TripTracking`, `Payment`, etc., not as a destination requiring a back-stack traversal to reach.

## Driver App Navigation

```
AuthStack (unauthenticated)
  └── Login (Phone OTP)

OnboardingStack (registered, not yet active)
  ├── Document Submission
  └── Verification Status (polls/waits for approval, BR-11)

MainStack (active driver)
  ├── TabNavigator
  │     ├── Home (Availability Toggle)
  │     ├── Earnings Dashboard
  │     └── Profile
  ├── ActiveTripFlow (pushed when a ride is accepted)
  │     ├── Incoming Ride Request (also renderable as a push-triggered overlay)
  │     ├── Active Trip (navigate/status updates)
  │     └── Rate Rider
  └── SOSConfirmation (persistent overlay, same pattern as Customer app)
```

**Gate:** `MainStack` is unreachable until `driver_accounts.status = active` (BR-11) — the navigator itself enforces this, not just the API layer, so a driver never even sees a "go online" control they're not permitted to use (reinforces [Components.md](Components.md) `VerificationStatusBanner`).

## Admin Console Navigation

React Admin's resource-based routing maps directly to the resources in [08_Frontend/FolderStructure.md](FolderStructure.md) (`drivers`, `rides`, `disputes`, `zones`, `unions`, `payouts`, `analytics`). Menu visibility is RBAC-filtered per [07_Security/RBAC.md](../07_Security/RBAC.md) — an admin only sees navigation entries for resources their `admin_sub_role` grants access to, rather than seeing-but-being-blocked-from restricted sections.

## Deep Linking

Trip-share links (FR-33, [Components.md](Components.md) `TripShareSheet`) generate a URL that opens directly to a read-only trip-tracking view for the recipient, without requiring login — a distinct, unauthenticated navigation entry point separate from the main authenticated stacks above.

## Connectivity-Aware Navigation

Given ADR-004 (offline-tolerant, not offline-first), navigation state itself is preserved locally across connectivity drops — a rider mid-`BookingFlow` who loses signal stays on the same screen with a connectivity indicator ([Components.md](Components.md) `ConnectivityBanner`) rather than being redirected to an error screen, consistent with the resilience principle in [Screens.md](Screens.md).
