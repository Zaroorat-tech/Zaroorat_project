# AWS

> Status: Reviewed — 2026-07-02

Consolidated AWS service inventory for Zaroorat, referenced throughout [04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md) and [10_DevOps](../10_DevOps/) — this document is the single list of "what AWS services are we actually using and why."

> **MVP note (ADR-010) *(added 2026-07-09)*.** The EKS workload at MVP is the **single modular-monolith deployable** ([../04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md#adr-010-ship-as-a-modular-monolith-at-mvp-extractable-to-the-12-services-later)), not 12 services; the managed-service inventory (RDS/ElastiCache/etc.) is unchanged. The 12-service framing is the **extraction target**.

## Region

`ap-south-1` (Mumbai) — per [04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md) ADR-005, the nearest fully-featured AWS region to Jammu & Kashmir. No region is truly close; this is the best available option, with the latency implication handled client-side (ADR-004) rather than assumed away.

## Service Inventory

| AWS Service | Purpose | Reference |
|---|---|---|
| EKS (Kubernetes) | Runs all 12 backend services | [10_DevOps/Kubernetes.md](../10_DevOps/Kubernetes.md) |
| RDS (PostgreSQL, Multi-AZ) | Primary datastore, one instance with per-service schemas at Phase 1-3 scale | [05_Database/Schema.md](../05_Database/Schema.md), [BackupStrategy.md](../05_Database/BackupStrategy.md) |
| ElastiCache (Redis) | Zone/pricing config cache, rate-limit counters | [09_Backend/Caching.md](../09_Backend/Caching.md) |
| Managed event bus (Kafka-class) | Async domain events | [04_Architecture/EventArchitecture.md](../04_Architecture/EventArchitecture.md) |
| CloudFront + S3 | Admin console static asset hosting | [04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md) |
| Secrets Manager | All service credentials, API keys, signing keys | [07_Security/Secrets.md](../07_Security/Secrets.md) |
| KMS | Encryption key management | [07_Security/Encryption.md](../07_Security/Encryption.md) |
| IAM (incl. IRSA) | Service account permissions, scoped per-service | [10_DevOps/Kubernetes.md](../10_DevOps/Kubernetes.md) |
| Certificate Manager | TLS certificates | [07_Security/Encryption.md](../07_Security/Encryption.md) |
| S3 (audit archive) | Long-term audit table export beyond RDS snapshot retention | [05_Database/BackupStrategy.md](../05_Database/BackupStrategy.md) |
| CloudWatch (or equivalent) | Metrics, logs, alerting backbone | [Monitoring.md](Monitoring.md) |

## Cost Posture

Given the Month 9 break-even target ([00_Project_Overview/Goals.md](../00_Project_Overview/Goals.md)), infrastructure cost is tracked as part of the contribution-margin calculation in [01_Business/RevenueModel.md](../01_Business/RevenueModel.md) — Phase 1 provisioning (per [10_DevOps/Terraform.md](../10_DevOps/Terraform.md) environment sizing) deliberately starts lean (minimal replica counts) rather than over-provisioning for hypothetical Phase 3 scale before it's needed.

## Cross-Region Backup

Snapshots replicated to a secondary region per [05_Database/BackupStrategy.md](../05_Database/BackupStrategy.md) — the only cross-region AWS usage at this phase; full multi-region active deployment is explicitly out of scope until Phase 4+ ([04_Architecture/HLD.md](../04_Architecture/HLD.md) scalability path).

## Related

- [Production.md](Production.md) — the live environment built on this AWS footprint
- [10_DevOps/Terraform.md](../10_DevOps/Terraform.md) — how this is provisioned
