# Repository Pattern

> Status: Reviewed — 2026-07-02

The data-access layer pattern used across all services (`repositories/` in [FolderStructure.md](FolderStructure.md)), sitting below `services/` per [ServiceArchitecture.md](ServiceArchitecture.md).

## Why Repositories, Not Direct ORM Calls in Services

Isolating all SQLAlchemy query construction behind repository classes means: (1) business logic in `services/` stays testable with a mocked repository, no real database needed ([11_Testing/UnitTesting.md](../11_Testing/UnitTesting.md)); (2) query patterns for a given entity live in one place, making [05_Database/IndexStrategy.md](../05_Database/IndexStrategy.md) decisions traceable to actual code rather than scattered ad hoc queries.

## Standard Repository Interface

```python
class RideRepository:
    async def get_by_id(self, ride_id: UUID) -> Ride | None: ...
    async def get_by_idempotency_key(self, key: str) -> Ride | None: ...
    async def create(self, data: RideCreateInput) -> Ride: ...
    async def update_status(self, ride_id: UUID, new_status: RideStatus) -> Ride: ...
    async def list_by_rider(self, rider_id: UUID, cursor: str | None) -> list[Ride]: ...
```

Every repository follows this shape: explicit, narrowly-named methods matching actual query patterns from [05_Database/IndexStrategy.md](../05_Database/IndexStrategy.md) — not a generic `find(criteria)` catch-all that hides what queries the service actually runs and makes index planning guesswork.

## Append-Only Table Repositories

Repositories over append-only tables (`ride_state_transitions`, `commission_ledger_entries`, `sos_events`, `fares` — see [05_Database/AuditTables.md](../05_Database/AuditTables.md)) expose only `create()` and read methods — **no `update()` method exists on these repository classes at all**, not just "unused." This makes accidental mutation of audit-critical data a compile-time-obvious absence rather than a runtime discipline problem.

```python
class CommissionLedgerRepository:
    async def create(self, entry: LedgerEntryInput) -> LedgerEntry: ...
    async def list_by_driver(self, driver_id: UUID, period: DateRange) -> list[LedgerEntry]: ...
    # No update() or delete() — intentionally absent, see 05_Database/AuditTables.md
```

## Transactions

Multi-step writes that must be atomic (e.g., creating a `Ride` and its initial `RideStateTransition` row together) are wrapped in a single database transaction managed at the repository or service layer — never left to "mostly works" eventual consistency for data that lives in the same database/schema.

## Cross-Service Data — Not a Repository Concern

Per [ServiceArchitecture.md](ServiceArchitecture.md), a repository never reaches into another service's schema — if `ride-service` needs driver eligibility data, that's a `DriverEligibilityClient` call from the service layer, not a repository method querying `driver_service`'s tables. Repositories are scoped strictly to their own service's schema (see [05_Database/Schema.md](../05_Database/Schema.md)).

## Related

- [ServiceArchitecture.md](ServiceArchitecture.md) — how repositories are consumed
- [DatabaseAccess.md](DatabaseAccess.md) — connection/session management underlying repositories
- [05_Database/AuditTables.md](../05_Database/AuditTables.md) — which tables get read-only repositories
