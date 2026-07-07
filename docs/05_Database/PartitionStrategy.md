# Partition Strategy

> Status: Reviewed — 2026-07-02

Zaroorat's Phase 1-3 data volume (single-city, then a handful of tourist corridors, see [00_Project_Overview/ProjectScope.md](../00_Project_Overview/ProjectScope.md)) does not justify database partitioning at launch. This document defines the trigger conditions and planned approach for *when* it becomes necessary, so the decision isn't made reactively under production pressure.

## Current Position: No Partitioning at MVP

At Phase 1-2 scale (Srinagar only, target 500 active drivers per [00_Project_Overview/Goals.md](../00_Project_Overview/Goals.md)), expected row counts for even the highest-volume table (`rides`) are well within what a single unpartitioned Postgres table handles comfortably with proper indexing (see [IndexStrategy.md](IndexStrategy.md)). Introducing partitioning now would add operational complexity with no measurable benefit.

## Planned Partitioning Approach (Trigger-Based, Not Pre-Emptive)

| Table | Partition Key (when triggered) | Trigger Condition |
|---|---|---|
| `rides` (ride_service) | `created_at` (monthly range partitions) | Row count exceeds ~10M or query latency on trip-history/audit queries degrades measurably |
| `ride_state_transitions` (ride_service) | `created_at` (monthly range partitions) | Grows faster than `rides` (multiple rows per ride); partition alongside `rides` |
| `commission_ledger_entries` (payments_service) | `created_at` (monthly range partitions) | Same trigger as `rides`; financial audit queries typically scope to a date range anyway, making this a natural fit |
| `sos_events` (safety_service) | Not partitioned | Volume is inherently low (safety incidents are rare relative to ride volume) — partitioning here would be premature optimization indefinitely |

## Why Time-Range Partitioning, Not Zone-Based

Zone-based partitioning was considered (Srinagar vs. Gulmarg vs. Pahalgam, per [00_Project_Overview/Roadmap.md](../00_Project_Overview/Roadmap.md) phases) but rejected as the primary strategy: cross-zone queries (platform-wide KPIs in [01_Business/BRD.md](../01_Business/BRD.md) Section 14) would become more complex, and zone data volume is likely to stay skewed toward Srinagar for the foreseeable future rather than evenly distributed — time-range partitioning benefits all zones equally as the platform ages.

## Old Partition Archival

Once partitioning is triggered, partitions older than the audit retention period (see [BackupStrategy.md](BackupStrategy.md)) can be detached and archived to cold storage rather than kept in the primary database — this is the main operational benefit partitioning unlocks, beyond query performance.

## Review Trigger

This document should be revisited (not on a calendar schedule, but) when: (a) any table listed above crosses its row-count trigger, or (b) query latency on trip-history or audit-trail endpoints measurably regresses in production monitoring (see [12_Deployment/Monitoring.md](../12_Deployment/Monitoring.md)).
