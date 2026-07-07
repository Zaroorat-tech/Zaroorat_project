# State Management

> Status: Reviewed — 2026-07-02

State management approach for Customer app and Driver app (React Native), plus how it interacts with the offline-tolerant architecture ([04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md) ADR-004).

## Approach: Server State vs. Client State, Kept Separate

- **Server state** (ride status, fare, driver location, earnings) — managed via a query/cache library (React Query-class tooling), not manually synced into a global store. This gives built-in retry/refetch behavior that directly supports NFR-6 (booking flow tolerates network drops).
- **Client/UI state** (form inputs, navigation-adjacent local state, SOS-overlay visibility) — local component state or a lightweight global store (Zustand-class), kept deliberately separate from server state so the two don't get tangled into one large, hard-to-reason-about store.

## Offline Queue as a Distinct State Layer

Given ADR-004, there is a third state layer beyond server/client state: the **offline write queue** (`packages/offline-sync`, see [FolderStructure.md](FolderStructure.md)) — pending mutations (booking confirmation, SOS trigger, status updates) that haven't yet been acknowledged by the server. This queue:

- Persists to local device storage (survives app restart, not just in-memory) — critical given a hill-station connectivity drop could last longer than an app session.
- Is the source of truth for "did this SOS actually get sent" — the UI reflects queue state (`pending` / `sent` / `acknowledged`), not an optimistic assumption (FR-32, ES-13).
- Retries with backoff, and surfaces queue depth/age to the `ConnectivityBanner` component ([Components.md](Components.md)) so a rider isn't left wondering whether their action registered.

## Ride/Trip State Machine on the Client

The client mirrors the **authoritative 11-state BR-56 lifecycle** (`requested → searching → driver_assigned → driver_accepted → driver_arriving → driver_arrived → started → in_progress → completed → payment_completed → closed`, plus `cancelled`; see [04_Architecture/LLD.md](../04_Architecture/LLD.md) and [05_Database/Schema.md](../05_Database/Schema.md) `ride_status`) as the single source of truth for the active trip, driven by server state (polling or push) rather than client-inferred transitions — the client never advances trip state locally without server confirmation, since an incorrect local-only state (e.g., showing "trip started" before the server confirms) could mislead a rider about their booking's actual status.

The rider-facing UI may **collapse** several backend states into fewer display states (e.g., `driver_assigned`/`driver_accepted`/`driver_arriving` all read as "Driver on the way") via `TripStatusIndicator` ([Components.md](Components.md)) — but this is a *display mapping*, not a separate client state machine, and the underlying state tracked always uses the exact BR-56 enum values so it never drifts from the server.

## Driver Availability State

`AvailabilityToggle` ([Components.md](Components.md)) state is optimistic-UI (toggles immediately) but reconciles against the server response — if the server rejects (e.g., BR-11 gate, ZRT-4001), the toggle reverts with an explanation, rather than the UI silently drifting from actual server-side availability.

## Admin Console State

React Admin's built-in data-provider caching pattern is used as-is (see [FolderStructure.md](FolderStructure.md) `dataProvider.ts`) — no separate global state library needed for the Admin console, since its state needs (list/detail views backed by admin-gateway) fit React Admin's standard model well.

## What We're Not Building

No custom offline conflict-resolution/merge logic (e.g., CRDTs) — explicitly out of scope per ADR-004's "offline-tolerant, not offline-first" boundary. The offline queue handles retry of *not-yet-sent* mutations; it does not attempt to reconcile conflicting concurrent edits, since the domain (ride booking, SOS) doesn't have a legitimate case for concurrent conflicting edits to the same resource from the same user.

## Related

- [04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md) ADR-004 — the architectural boundary this state design implements
- [Components.md](Components.md) `ConnectivityBanner` — UI surface for offline-queue state
