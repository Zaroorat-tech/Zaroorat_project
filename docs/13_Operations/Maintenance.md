# Maintenance

> Status: Reviewed — 2026-07-02

Routine, planned operational maintenance — distinct from [IncidentResponse.md](IncidentResponse.md) (unplanned) and [DisasterRecovery.md](DisasterRecovery.md) (catastrophic).

## Maintenance Categories

| Category | Examples | Cadence |
|---|---|---|
| Dependency updates | Python/FastAPI packages, React Native/React Admin versions, base Docker images | Regular (e.g., monthly), plus immediate for security patches ([07_Security/OWASP.md](../07_Security/OWASP.md) A06) |
| Secret/credential rotation | Database credentials, JWT signing key, third-party API keys | Per schedule in [07_Security/Secrets.md](../07_Security/Secrets.md) |
| Backup restore testing | Quarterly restore verification | Per [05_Database/BackupStrategy.md](../05_Database/BackupStrategy.md) |
| DR drills | Full regional failover simulation | Before Phase 3, then periodically per [DisasterRecovery.md](DisasterRecovery.md) |
| Database maintenance | Index health checks, query plan review against [05_Database/IndexStrategy.md](../05_Database/IndexStrategy.md) | Ongoing, triggered by [12_Deployment/Monitoring.md](../12_Deployment/Monitoring.md) signals or the Phase 1→2 gate review |
| Audit log / cold-storage archival | Moving aged data per retention policy | Per [05_Database/AuditTables.md](../05_Database/AuditTables.md) retention rules |
| Union agreement review | Periodic check that `union_agreements` reflect current real-world terms | Per [01_Business/BusinessWorkflow.md](../01_Business/BusinessWorkflow.md) — operational, not purely technical maintenance |

## Scheduling Around Peak Demand

Per [12_Deployment/Production.md](../12_Deployment/Production.md) "Change Freeze Windows," routine maintenance (dependency updates, non-urgent database maintenance) is scheduled outside Friday-Sunday tourist-peak windows and outside the run-up to the Phase 3 May 1 launch — maintenance that can wait a few days should never compete with the platform's highest-revenue periods.

## Maintenance vs. Zero-Downtime Requirement

Given NFR-5 (99.9% uptime) and NFR-6 (booking flow tolerates degradation but shouldn't be broken outright), maintenance is designed to be zero-downtime wherever possible — using the same rolling/Blue-Green mechanics as regular deploys ([12_Deployment/BlueGreen.md](../12_Deployment/BlueGreen.md)) rather than scheduled downtime windows. If a maintenance action genuinely requires downtime (rare), it is scheduled during the lowest-traffic period (overnight, off-season) and communicated in advance.

## Ownership

Each maintenance category has a clear owner (Engineering for technical maintenance, Business Development for union agreement review) — maintenance that has no owner tends not to happen until it becomes an incident, which is the failure mode this document exists to prevent.

## Related

- [IncidentResponse.md](IncidentResponse.md) — what happens when deferred maintenance becomes an incident
- [12_Deployment/Production.md](../12_Deployment/Production.md) — change freeze windows this respects
- [05_Database/BackupStrategy.md](../05_Database/BackupStrategy.md), [07_Security/Secrets.md](../07_Security/Secrets.md) — sources of specific maintenance cadences
