# Production

> Status: Reviewed — 2026-07-02

What "Production" means operationally for Zaroorat — the live environment serving real riders and drivers, distinct from Staging (see [04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md) "Environments").

## Production Readiness Checklist

Before any zone goes live in Production, per the phase gates in [00_Project_Overview/Roadmap.md](../00_Project_Overview/Roadmap.md) and [Milestones.md](../00_Project_Overview/Milestones.md):

- [ ] All MVP-scoped FRs ([03_Requirements/FunctionalRequirements.md](../03_Requirements/FunctionalRequirements.md)) implemented and integration-tested
- [ ] Regulatory compliance confirmed for the target zone (BR-15, [01_Business/BRD.md](../01_Business/BRD.md) Assumptions)
- [ ] At least the connectivity-resilience NFRs (NFR-6, NFR-17) verified in real low-signal conditions for that zone ([00_Project_Overview/Milestones.md](../00_Project_Overview/Milestones.md) M2.5)
- [ ] Monitoring and alerting live ([Monitoring.md](Monitoring.md))
- [ ] Backup and restore tested ([05_Database/BackupStrategy.md](../05_Database/BackupStrategy.md))
- [ ] Rollback path verified ([Rollback.md](Rollback.md))
- [ ] RBAC/admin accounts provisioned per [07_Security/RBAC.md](../07_Security/RBAC.md), least-privilege by default

## Zone-by-Zone Rollout

Production isn't a single "on" switch — zones activate incrementally per [00_Project_Overview/Roadmap.md](../00_Project_Overview/Roadmap.md) phases (Srinagar → Gulmarg → Pahalgam → Sonamarg). A zone's admin-console pricing/zone config ([06_APIs/AdminAPI.md](../06_APIs/AdminAPI.md)) is not published until that zone has passed its own readiness review, even though the underlying Production infrastructure is shared across zones.

## Change Freeze Windows

No non-critical deploys during the highest-traffic tourist-season weekends (Friday-Sunday peaks, per [01_Business/CompetitorResearch.md](../01_Business/CompetitorResearch.md) demand patterns) — matches standard practice of avoiding risk during peak revenue windows; hotfixes for safety/payment-correctness issues are exempt from this freeze.

## Access to Production

Direct production database/infrastructure access is restricted to a small engineering group via IAM ([07_Security/Secrets.md](../07_Security/Secrets.md) "Admin/Ops Access to Secrets"); day-to-day operational needs (verification approvals, dispute resolution, pricing config) go through the Admin console ([02_Product/AdminJourney.md](../02_Product/AdminJourney.md)), not direct database access — keeps the audit trail ([07_Security/AuditLogs.md](../07_Security/AuditLogs.md)) meaningful and complete.

## Related

- [AWS.md](AWS.md) — infrastructure this runs on
- [Monitoring.md](Monitoring.md) — how Production health is observed
- [13_Operations/Runbooks.md](../13_Operations/Runbooks.md) — day-to-day Production operational procedures
