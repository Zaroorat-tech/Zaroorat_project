# Terraform

> Status: Reviewed — 2026-07-02

Infrastructure-as-code for the AWS topology defined in [04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md) — this document covers how that architecture is provisioned and kept reproducible, addressing [07_Security/OWASP.md](../07_Security/OWASP.md) A05 (Security Misconfiguration) by avoiding manual console-driven infrastructure changes.

## Why Terraform

All infrastructure (VPC, RDS, ElastiCache, EKS/Kubernetes cluster, IAM roles, Secrets Manager entries) is defined as code, not created manually via the AWS Console — manual changes drift from documentation, are hard to audit ([07_Security/AuditLogs.md](../07_Security/AuditLogs.md) doesn't cover infrastructure clicks), and can't be reliably reproduced for a second environment.

## Module Structure

```
infra/
  modules/
    vpc/                 # Network topology, subnets, security groups
    rds/                  # PostgreSQL instance, Multi-AZ config (05_Database/BackupStrategy.md)
    redis/                  # ElastiCache cluster (09_Backend/Caching.md)
    eks/                     # Kubernetes cluster (Kubernetes.md)
    secrets/                  # Secrets Manager entries, IAM policies (07_Security/Secrets.md)
    cdn/                        # CloudFront for Admin console static assets
  environments/
    staging/
      main.tf              # Composes modules above for Staging
    production/
      main.tf              # Composes modules above for Production
```

Modules are shared between Staging and Production environments with environment-specific variables (instance sizes, replica counts) — this guarantees Staging is topologically representative of Production (same modules, smaller scale), which is what makes Staging validation in [CI-CD.md](CI-CD.md) meaningful.

## State Management

Terraform state stored remotely (S3 backend with DynamoDB locking) — never local state files, which would make collaborative infrastructure changes across a team unsafe and untracked.

## Region

`ap-south-1` (Mumbai) per [04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md) ADR-005 — hardcoded as the primary region in the Terraform configuration, with the cross-region backup replication target ([05_Database/BackupStrategy.md](../05_Database/BackupStrategy.md)) as a secondary region variable.

## Change Process

Infrastructure changes go through the same PR review process as application code ([GitStrategy.md](GitStrategy.md)) — a `terraform plan` output is posted to the PR for review before `terraform apply`, and applies to Production require the same manual-gate discipline as application deploys ([CI-CD.md](CI-CD.md)).

## Scaling Path

Given [04_Architecture/HLD.md](../04_Architecture/HLD.md) NFR-8 (scale without rewrite) and the Phase 3 tourist-corridor expansion timeline ([00_Project_Overview/Roadmap.md](../00_Project_Overview/Roadmap.md)), Terraform variables for replica counts and instance sizes are parameterized specifically so scaling ahead of the May 1 deadline is a variable change and `apply`, not new infrastructure design work under time pressure.

## Related

- [Kubernetes.md](Kubernetes.md) — what runs on the EKS cluster this provisions
- [04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md) — the architecture this codifies
