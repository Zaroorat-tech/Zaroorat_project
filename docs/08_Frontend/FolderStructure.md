# Frontend Folder Structure

> Status: Reviewed — 2026-07-02

Covers the Customer app and Driver app (both React Native, sharing a monorepo structure) — React Admin folder structure is called out separately at the end. Matches [09_Backend/FolderStructure.md](../09_Backend/FolderStructure.md) conventions where applicable, so engineers moving between frontend and backend see consistent patterns.

## Monorepo Layout

```
apps/
  customer-app/          # React Native — rider-facing
  driver-app/             # React Native — driver-facing
  admin-console/          # React Admin — Zaroorat Ops
packages/
  ui-kit/                 # Shared design-system components (Theme.md, Components.md)
  api-client/             # Generated/typed client from 06_APIs/OpenAPI.yaml
  domain-types/           # Shared TypeScript types matching 05_Database/DataDictionary.md entities
  offline-sync/           # Shared offline-queue/retry logic (ADR-004, NFR-6)
```

**Why a monorepo:** Customer app and Driver app share significant surface (auth flow, SOS, trip tracking, offline-tolerant networking per [04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md) ADR-004) — a shared `ui-kit` and `offline-sync` package avoids duplicating this logic in two places, which would be a correctness risk given how safety-critical SOS/offline behavior is.

## Per-App Structure (Customer App / Driver App)

```
customer-app/
  src/
    screens/           # One folder per screen (Screens.md), e.g. BookRide/, TripTracking/
    navigation/         # Navigator config (Navigation.md)
    components/         # App-specific components (not shared across apps)
    hooks/              # Custom hooks (e.g., useRideBooking, useSOSQueue)
    state/               # State management (StateManagement.md)
    services/            # API client usage, wraps packages/api-client
    offline/              # App-specific offline-queue wiring on top of packages/offline-sync
    utils/
  App.tsx
```

## React Admin (admin-console) Structure

```
admin-console/
  src/
    resources/          # React Admin resource definitions, one per admin-gateway resource
      drivers/           # Verification queue, driver detail
      rides/              # Live monitoring, audit trail view
      disputes/
      zones/              # Pricing/fare-floor config
      unions/
      payouts/
      analytics/
    components/          # Admin-specific components (RBAC-gated menu, KPI widgets)
    dataProvider.ts       # Maps React Admin's data provider interface to admin-gateway (06_APIs/AdminAPI.md)
    authProvider.ts        # Wires into 07_Security/Authentication.md OTP flow + RBAC
```

**Why resources mirror admin-gateway endpoints 1:1:** keeps the mapping from [06_APIs/AdminAPI.md](../06_APIs/AdminAPI.md) to UI code mechanical and easy to audit — a new admin-gateway endpoint should have an obvious corresponding resource folder, not require guessing where UI logic belongs.

## Naming Conventions

- Screens: PascalCase folder matching the screen name (`BookRide/`, `TripTracking/`), containing `index.tsx` + colocated styles/tests.
- Shared components in `packages/ui-kit`: PascalCase, one component per file, matching [Components.md](Components.md) naming.
- Hooks: `use<Thing>` per React convention.

## Related

- [Navigation.md](Navigation.md) — how screens connect
- [StateManagement.md](StateManagement.md) — what lives in `state/`
- [09_Backend/FolderStructure.md](../09_Backend/FolderStructure.md) — backend equivalent
