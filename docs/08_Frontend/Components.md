# Components

> Status: Reviewed — 2026-07-02

Component inventory for `packages/ui-kit` (shared) and app-specific components, realizing the principles in [DesignSystem.md](DesignSystem.md) using [Theme.md](Theme.md) tokens.

## Shared Components (`packages/ui-kit`)

| Component | Used In | Notes |
|---|---|---|
| `FareDisplay` | Customer app (booking), Driver app (earnings) | Uses `type.display` token (Theme.md); must render clearly even under poor connectivity where only a cached/last-known value may be available — shows a "last updated" indicator if stale |
| `SOSButton` | Customer app, Driver app | Fixed-position, `color.danger`, always rendered on the active-trip screen per BR-13/NFR-14 — not conditionally mounted based on scroll position or navigation state |
| `TripStatusIndicator` | Customer app, Driver app, Admin console | Icon + text + color per [DesignSystem.md](DesignSystem.md) accessibility baseline; maps directly to `ride_status` enum ([05_Database/Schema.md](../05_Database/Schema.md)) |
| `RideTypeSelector` | Customer app | Auto-rickshaw / Sedan / SUV selection (FR-5) |
| `ConnectivityBanner` | Customer app, Driver app | Surfaces degraded-connectivity state distinctly from "no drivers available" (ES-19) — a cross-cutting component, not screen-specific |
| `RatingInput` | Customer app, Driver app | Star/score input, shared component with different copy per context |
| `PrimaryButton` / `SecondaryButton` | All apps | Standard tap-target-compliant buttons (DesignSystem.md accessibility baseline) |
| `ErrorState` | All apps | Maps [06_APIs/ErrorCodes.md](../06_APIs/ErrorCodes.md) codes to user-facing copy/icon per app context |

## Customer App Components

| Component | Screen | Notes |
|---|---|---|
| `PickupDropoffPicker` | Book Ride | Map-based location selection |
| `DriverTrackingMap` | Trip Tracking | Live driver location (FR-14) |
| `TripShareSheet` | Trip Tracking | Enables live trip sharing (FR-33) |
| `PaymentMethodSelector` | Payment | Cash / UPI toggle (BR-6, FR-21) |
| `FixedFareRouteCard` | Tourist Booking *(Phase 2/3)* | Displays fixed fare per route (BR-5) |

## Driver App Components

| Component | Screen | Notes |
|---|---|---|
| `AvailabilityToggle` | Home | Online/offline switch, disabled with explanation if not yet verified (BR-11, ZRT-4001) |
| `RideRequestCard` | Incoming Request | Accept/reject with response-window countdown (FR-10) |
| `DocumentUploadForm` | Verification | Multi-document submission (FR-25) |
| `EarningsSummaryCard` | Earnings | Gross/commission/net breakdown (FR-22) |
| `VerificationStatusBanner` | Home | Shows pending/rejected/active state persistently until active |

## Admin Console Components (React Admin customizations)

| Component | Resource | Notes |
|---|---|---|
| `VerificationQueueList` | Drivers | Custom list view over React Admin's default, prioritized by submission age |
| `LiveRideMap` | Rides | Real-time map, not a standard React Admin pattern — custom-built |
| `FareFloorGuard` | Zones | Blocks fare-floor form submission client-side if no agreement exists, mirroring the server-side BR-9/ZRT-5001 check for immediate feedback rather than a round-trip error |
| `AuditTrailViewer` | Rides, Disputes | Renders the reconstructed audit trail from [06_APIs/AdminAPI.md](../06_APIs/AdminAPI.md) `GET /admin/rides/{id}/audit-trail` |
| `KPIDashboardWidgets` | Analytics | Zone-segmented KPI cards matching [01_Business/BRD.md](../01_Business/BRD.md) Section 14 |

## Component Ownership Rule

A component moves from "app-specific" to `packages/ui-kit` only once a second app needs it with genuinely identical behavior — avoids premature abstraction (see [DesignSystem.md](DesignSystem.md) Component Philosophy).
