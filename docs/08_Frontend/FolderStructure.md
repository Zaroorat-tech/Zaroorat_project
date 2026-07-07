# Frontend Folder Structure

> Status: Reviewed — 2026-07-07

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

*(revised 2026-07-07 — replaces the earlier flat `src/{screens,navigation,state,…}` sketch. The scaffolded app adopts a **modular-monolith** layout on **Expo Router** file-based routing; the original sketch predated that decision and no longer matched the code. See the "chore: scaffold modular-monolith structure" commit.)*

Each React Native app has two top-level trees: the **Expo Router route tree** (`app/`, thin route files) and the **source tree** (`src/`, all real logic). Route files under `app/` must stay thin — they compose and re-export a screen from the owning module's `screens/`; feature logic never lives in `app/`.

```
customer-app/
  app/                      # Expo Router — file-based routes ONLY (thin; delegate to src/modules/*/screens)
    index.tsx               #   entry route `/` — plays the logo intro, then replaces to /welcome
    (auth)/                 #   route group: welcome, login, otp, permissions, onboarding
    (app)/                  #   route group: tab layout + authenticated routes
    modal/                  #   modal routes
    _layout.tsx  +not-found.tsx   # _layout hosts app-wide providers + the OS→intro splash handoff
  src/
    core/                   # Cross-cutting infrastructure, feature-agnostic — imported by every module
      api/                  #   HTTP + React Query client (wraps packages/api-client)
      network/  websocket/  auth/  storage/  config/  errors/  monitoring/  analytics/
      localization/  permissions/  theme/  validation/  constants/  hooks/  types/  utils/
    modules/                # One folder per feature (kebab-case) — see "Modules" below
      <feature>/
    shared/                 # Presentational, feature-agnostic UI + assets (no business logic)
      ui/  components/  animations/  lottie/  icons/  images/  fonts/  assets/
    tests/                  # Cross-module / app-level test setup
```

**Do not create `src/app/`.** *(clarified 2026-07-07)* Expo Router treats `src/app/` as a routes root and, when it exists, **uses it instead of the top-level `app/`** — an empty `src/app/` silently shadows the entire real route tree (this happened in the initial scaffold and broke all routing). App-composition concerns (providers, the OS-splash → intro handoff, navigation config) live in the route tree itself — the root **`app/_layout.tsx`** — which is the idiomatic Expo Router home for them.

### Modules

Each `src/modules/<feature>/` is a self-contained vertical slice. A module owns its slice end-to-end and exposes its **public API through `index.ts`** — other modules import only from that barrel, never reach into a module's internals. Full folder set (create sub-folders **lazily**, only when a module actually uses them — an empty folder is a liability, not documentation):

```
modules/<feature>/
  index.ts        # public API barrel — the ONLY entry point other modules may import
  screens/        # feature screens (Expo Router routes re-export these)
  components/      # feature-scoped components
  hooks/          # feature-scoped hooks (use<Thing>)
  store/          # Zustand slice — client state (was "state/" in the old sketch)
  api/            # React Query queries/mutations for this feature
  repository/     # data-access wrapping core/api
  services/       # orchestration / business logic
  dto/  mappers/  models/  types/   # wire DTOs → mappers → domain models/types
  validation/     # input/schema validation
  permissions/    # feature permission gating
  constants/  utils/  analytics/    # feature-scoped helpers
  tests/          # feature tests
```

**State ownership (replaces the old `state/` folder):** client/UI state lives in each module's `store/` (Zustand); server state lives in each module's `api/` (React Query); truly global client state lives in `core/`. See [StateManagement.md](StateManagement.md).

**Offline behavior (replaces the old `offline/` folder):** app-specific offline-queue wiring lives in `core/network` + `core/storage` on top of `packages/offline-sync` (ADR-004, NFR-6) — it is cross-cutting infrastructure, not a feature.

**Module boundaries — avoid overlap:** because features can blur together, keep these boundaries explicit so the same logic does not land in two modules — the ride lifecycle (BR-56 11-state machine) is split `booking` (pre-ride request/quote) → `trip` (active ride) → `ride-history` (completed rides); money is split `wallet` (balance/top-up) vs `payment` (methods/checkout); place logic is `map` (rendering) vs `search`/`addresses` (place lookup/saved places). Shared logic between two modules goes to `core/` or `shared/`, never copied.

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

- Modules: kebab-case folder under `src/modules/` (`ride-history/`, `booking/`), each exposing a public `index.ts` barrel. **Plural vs singular:** a module is **plural** only when its domain is a set the user accumulates (`addresses`, `rewards`, `settings`, `notifications`); single-domain or process features are **singular** (`booking`, `payment`, `map`, `search`, `authentication`). A module's name must match its Expo Router route segment exactly.
- Routes (`app/`): Expo Router file-based — lowercase route files (`login.tsx`, `otp.tsx`) and route groups in parentheses (`(auth)/`, `(app)/`). Route files stay thin and re-export a module screen.
- Screen components (`modules/<feature>/screens/`): PascalCase file/folder matching the screen name (`BookRideScreen`, `TripTrackingScreen`), containing the component + colocated styles/tests.
- Shared components in `packages/ui-kit` and `src/shared/ui`: PascalCase, one component per file, matching [Components.md](Components.md) naming.
- Hooks: `use<Thing>` per React convention.

## Related

- [Navigation.md](Navigation.md) — how screens connect
- [StateManagement.md](StateManagement.md) — what lives in module `store/` (Zustand) vs `api/` (React Query)
- [09_Backend/FolderStructure.md](../09_Backend/FolderStructure.md) — backend equivalent
