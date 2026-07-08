# Migration Strategy

> Status: Reviewed — 2026-07-02

How schema changes are made safely across 12 independently deployable services (see [04_Architecture/Microservices.md](../04_Architecture/Microservices.md)), each with its own Postgres schema.

> **MVP note (ADR-010) *(added 2026-07-09)*.** At MVP the 12 schemas live in **one database owned by one modular-monolith deployable** ([../04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md#adr-010-ship-as-a-modular-monolith-at-mvp-extractable-to-the-12-services-later)) with one Alembic history; **per-module schema ownership and the no cross-schema FK rule still hold**. The per-service, independently deployed migration framing here is the **extraction target**.

## Tooling

Alembic (standard for FastAPI/SQLAlchemy stacks, matches [09_Backend](../09_Backend/) conventions). Each service owns its own Alembic migration history — migrations are never shared or run cross-service, consistent with the data-ownership rule in [04_Architecture/Microservices.md](../04_Architecture/Microservices.md).

## Migration File Naming

Per [NamingConvention.md](NamingConvention.md): `YYYYMMDDHHMMSS_<verb>_<description>.py`, e.g., `20260702120000_create_rides_table.py`, `20260815090000_add_fixed_fare_route_id_to_rides.py`.

## Safe-Migration Rules

1. **Additive-first.** New columns are added nullable (or with a default) in one migration/deploy; backfilled; then constrained (`NOT NULL`, etc.) in a later migration once backfill is confirmed complete. Never ship a breaking schema change and a code change that depends on it in the same deploy.
2. **No destructive migrations without a rollback plan.** Dropping a column or table requires confirming no service/consumer still reads it (check event schema consumers too — see [04_Architecture/EventArchitecture.md](../04_Architecture/EventArchitecture.md)) and a documented rollback path in the migration's PR description.
3. **Financial/audit tables get extra scrutiny.** Any migration touching `fares`, `commission_ledger_entries`, `cash_receivables`, `payout_runs`, `ride_state_transitions`, or `sos_events` (see [AuditTables.md](AuditTables.md)) requires a second reviewer familiar with [01_Business/BusinessRules.md](../01_Business/BusinessRules.md) BR-2/BR-3/BR-7/BR-8/BR-14 before merge — schema mistakes here have direct financial or dispute-resolution consequences.
4. **Migrations run automatically in CI/CD** against staging before production promotion (see [10_DevOps/CI-CD.md](../10_DevOps/CI-CD.md)), never manually against production.
5. **Zero-downtime by default.** Given the platform must stay available during Kashmir daytime/evening peak booking hours, migrations should not lock tables for extended periods — use `CREATE INDEX CONCURRENTLY`, avoid long-running `ALTER TABLE` on large tables once [PartitionStrategy.md](PartitionStrategy.md) triggers are reached.

## Enum/Status Changes

Adding a new value to an enum (e.g., a new `ride_status`) is treated as a breaking change for any consumer with a hardcoded switch/match statement — coordinate across the Customer app, Driver app, and Admin console per [02_Product/Modules.md](../02_Product/Modules.md) before shipping, not just the backend service.

## Cross-Service Coordination

Since services don't share schemas, most migrations are single-service and low-coordination. The exception is when a migration changes a field referenced in a domain event payload (e.g., `RideCompleted` event shape) — see [04_Architecture/EventArchitecture.md](../04_Architecture/EventArchitecture.md) schema-evolution rule: additive-only changes to event payloads, consumers must tolerate new optional fields.

## Rollback

Every migration must have a corresponding `downgrade()` implemented and tested in staging — "we'll figure out rollback if needed" is not acceptable for a system handling live financial and safety data. Full deployment-level rollback (distinct from schema rollback) is covered in [12_Deployment/Rollback.md](../12_Deployment/Rollback.md).
