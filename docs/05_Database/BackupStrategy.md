# Backup Strategy

> Status: Reviewed — 2026-07-02

Backup and retention approach for the RDS PostgreSQL instance(s) described in [04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md).

## Backup Configuration

| Aspect | Approach |
|---|---|
| **Automated backups** | AWS RDS automated daily snapshots, Multi-AZ (per [DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md)) |
| **Point-in-time recovery** | Enabled — transaction log backups allow restore to any point within the retention window, critical given financial ledger tables (see [AuditTables.md](AuditTables.md)) can't tolerate losing even a few hours of commission/payout data |
| **Snapshot retention** | 35 days rolling (RDS maximum for automated snapshots), plus monthly manual snapshots retained for 1 year |
| **Cross-region backup copy** | Snapshots replicated to a secondary AWS region, given ap-south-1 is already the nearest usable region ([04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md) ADR-005) — protects against regional outage without a viable "closer" failover region |

## Audit & Financial Data Retention

Distinct from operational backup retention above — per [AuditTables.md](AuditTables.md), audit-grade tables (`ride_state_transitions`, `commission_ledger_entries`, `sos_events`, `fares`, notification delivery logs) require longer logical retention (minimum 3 years, pending Legal confirmation per BR-15 regulatory compliance) than the 35-day operational snapshot window. This is served by:

1. Standard RDS snapshots for operational disaster recovery (short window, fast restore)
2. A separate periodic export of audit tables to cold storage (e.g., S3 with lifecycle policies) for long-term retention, decoupled from the operational database's restore cadence

## Backup Testing

Backup restoration is tested quarterly against a staging environment — an untested backup is not a reliable backup. Test restores validate both data integrity and that the restored financial ledger tables reconcile correctly (commission entries sum consistently with payout runs).

## Disaster Recovery Targets

| Metric | Target | Notes |
|---|---|---|
| **RPO (Recovery Point Objective)** | 5 minutes | Given point-in-time recovery via transaction logs |
| **RTO (Recovery Time Objective)** | 1 hour | For a full regional failover restore; faster for single-AZ issues given Multi-AZ setup |

Full disaster recovery runbook (not just database-level) lives in [13_Operations/DisasterRecovery.md](../13_Operations/DisasterRecovery.md) — this document covers the database backup mechanics that runbook depends on.

## Per-Service Backup Scope

Since each service owns its own schema (see [Schema.md](Schema.md)) on a shared RDS instance at Phase 1-3 scale, backups are instance-wide (all service schemas together) rather than per-service — simpler operationally, and consistent with the current single-instance deployment topology in [04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md). If a service is later split to its own database instance, that service's backup configuration must be established independently at that time.
