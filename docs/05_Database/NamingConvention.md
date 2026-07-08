# Naming Convention

> Status: Reviewed — 2026-07-02

Conventions all 12 module schemas (see [04_Architecture/Microservices.md](../04_Architecture/Microservices.md); the boundaries are kept as modules under [ADR-010](../04_Architecture/ArchitectureDecisionRecord.md#adr-010-ship-as-a-modular-monolith-at-mvp-extractable-to-the-12-services-later)) must follow, so any engineer can read any module's schema without relearning conventions per module.

## General Rules

- **snake_case** for all table and column names.
- **Plural table names**: `rides`, `driver_accounts`, `union_agreements` — not `ride`, `driver_account`.
- **Singular, descriptive column names**: `driver_id`, not `driver_ids` or `did`.
- **Primary key:** always `id` (UUID, see [DataDictionary.md](DataDictionary.md) for type rationale).
- **Foreign key columns:** `<referenced_table_singular>_id`, e.g., `ride_id`, `union_id`. Note: per [04_Architecture/Microservices.md](../04_Architecture/Microservices.md), foreign keys only exist *within* a service's own schema — cross-service references are stored as plain UUID columns with no DB-level FK constraint (e.g., `partner-service.driver_union_attributions.driver_id` references `driver-service.driver_accounts.id` logically, not via FK).
- **Timestamps:** `created_at`, `updated_at` on every table (UTC, `timestamptz`). Domain-specific timestamps use a descriptive prefix: `verified_at`, `driver_accepted_at`, `completed_at`.
- **Booleans:** prefixed `is_` or `has_`, e.g., `is_active`, `has_union_agreement`.
- **Enums:** stored as Postgres `enum` types or constrained text, named `<table_singular>_status`, e.g., `ride_status`, `verification_status`.
- **Money fields:** stored as `numeric` (not float), suffixed `_amount` or `_rate`, e.g., `fare_amount`, `commission_rate`. Currency is always INR (see [01_Business/PricingModel.md](../01_Business/PricingModel.md)) — no multi-currency column needed at this stage.

## Table Naming by Domain (per Service)

| Prefix/Pattern | Used For | Example |
|---|---|---|
| `*_events` | Immutable event/audit log tables | `ride_state_transitions`, `sos_events` |
| `*_config` | Admin-configurable settings | `zone_rate_configs` |
| `*_entries` / `*_ledger` | Append-only financial records | `commission_ledger_entries` |

## Schema Naming

Each module owns one Postgres schema (one database at MVP under [ADR-010](../04_Architecture/ArchitectureDecisionRecord.md#adr-010-ship-as-a-modular-monolith-at-mvp-extractable-to-the-12-services-later); its own database on extraction, per [05_Database/Schema.md](Schema.md) deployment note) named after the service boundary: `ride_service`, `pricing_service`, `payments_service`, etc. — matches [04_Architecture/Microservices.md](../04_Architecture/Microservices.md) service names with underscores. The `_service` suffix is retained under the monolith so the ~79 schema references across the DB docs stay stable and extraction needs no rename. *(monolith wording 2026-07-09)*

## Index Naming

`idx_<table>_<column(s)>`, e.g., `idx_rides_status`, `idx_rides_rider_id_created_at`. Full indexing rationale in [IndexStrategy.md](IndexStrategy.md).

## Migration File Naming

`YYYYMMDDHHMMSS_<verb>_<description>.py` (Alembic default-compatible), e.g., `20260702120000_create_rides_table.py` — see [MigrationStrategy.md](MigrationStrategy.md).

## Deviations Require Justification

Any table/column that doesn't follow this convention must have a one-line comment explaining why (e.g., matching an external API's field name exactly) — deviations should be rare and intentional, not accidental drift.
