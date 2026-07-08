# Disaster Recovery

> Status: Reviewed — 2026-07-02

The runbook for [05_Database/BackupStrategy.md](../05_Database/BackupStrategy.md)'s RPO/RTO targets — where that document defines the backup mechanics and targets, this document defines the actual recovery procedure and organizational response for the most severe infrastructure failure scenarios.

> **MVP note (ADR-010) *(added 2026-07-09)*.** At MVP recovery redeploys **one modular-monolith release** ([../04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md#adr-010-ship-as-a-modular-monolith-at-mvp-extractable-to-the-12-services-later)), not 12 services; steps that say "deploy all 12 services via Helm" are the **extraction-target** form. The count and boundaries stand.

## Disaster Scenarios Covered

| Scenario | Recovery Approach |
|---|---|
| Single AZ failure | Automatic failover via RDS Multi-AZ and Kubernetes pod rescheduling — no manual DR procedure needed, handled by [04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md) topology |
| Full regional outage (ap-south-1) | Manual DR procedure below — restore from cross-region snapshot ([05_Database/BackupStrategy.md](../05_Database/BackupStrategy.md)) into the secondary region |
| Data corruption (application bug writes bad data broadly) | Point-in-time recovery to just before the corrupting event ([05_Database/BackupStrategy.md](../05_Database/BackupStrategy.md) RPO), combined with [12_Deployment/Rollback.md](../12_Deployment/Rollback.md) to revert the causing code |
| Complete loss of Kubernetes cluster | Re-provision via [10_DevOps/Terraform.md](../10_DevOps/Terraform.md) (infrastructure-as-code means this is a re-`apply`, not a from-scratch rebuild), redeploy via [10_DevOps/Helm.md](../10_DevOps/Helm.md) |

## Regional Outage Recovery Procedure

```
1. Declare SEV-1 disaster per 13_Operations/IncidentResponse.md
2. Confirm ap-south-1 outage is regional, not a Zaroorat-specific issue (check AWS status)
3. Provision infrastructure in secondary region via Terraform (10_DevOps/Terraform.md)
4. Restore RDS from latest cross-region snapshot (05_Database/BackupStrategy.md)
5. Deploy all 12 services via Helm against restored database
6. Update DNS/routing to point to secondary region
7. Verify core flows (booking, payment, SOS) before declaring service restored
8. Communicate status to riders/drivers (if outage was customer-visible) and business stakeholders
```

Given `ap-south-1` is already the nearest viable region (ADR-005), the secondary region for DR is necessarily farther from Kashmir — this recovery path accepts higher latency during a DR event as a reasonable trade-off for availability, since a regional outage is rare and temporarily degraded performance is preferable to full unavailability.

> **Data-residency constraint (added 2026-07-03):** the DR secondary region **must be another Indian region** (e.g., a second Indian AWS region), not an overseas region. RBI payment-data localization requires financial (T2) data to remain in India, and DPDP applies to rider/driver PII — a cross-region snapshot restored outside India would violate both. This narrows "farther from Kashmir" to "farther, but still in India." See [../07_Security/DataGovernance.md](../07_Security/DataGovernance.md) §4.

## Recovery Targets (Restated from BackupStrategy.md)

- **RPO: 5 minutes** — via point-in-time recovery/transaction log backups
- **RTO: 1 hour** — for a full regional failover

These targets should be tested, not assumed — see [Related](#related) below.

## DR Drills

A full disaster recovery drill (simulating regional failover, not just a database restore test) should be conducted at least before Phase 3 launch (given the business cost of a tourist-season outage is especially high per [00_Project_Overview/Roadmap.md](../00_Project_Overview/Roadmap.md)) and periodically thereafter — an untested DR procedure carries the same risk as an untested backup ([05_Database/BackupStrategy.md](../05_Database/BackupStrategy.md) "Backup Testing").

## What Disaster Recovery Does NOT Cover

Routine single-service failures, deploy-caused bugs, and single-AZ issues are handled by [12_Deployment/Rollback.md](../12_Deployment/Rollback.md) and standard [13_Operations/IncidentResponse.md](IncidentResponse.md) — this document is reserved for genuinely catastrophic, infrastructure-wide scenarios, so it doesn't get diluted into a general incident playbook.

## Related

- [05_Database/BackupStrategy.md](../05_Database/BackupStrategy.md) — backup mechanics and RPO/RTO targets this executes against
- [IncidentResponse.md](IncidentResponse.md) — the broader process this escalates from
- [10_DevOps/Terraform.md](../10_DevOps/Terraform.md), [Helm.md](../10_DevOps/Helm.md) — infrastructure-as-code that makes re-provisioning tractable
