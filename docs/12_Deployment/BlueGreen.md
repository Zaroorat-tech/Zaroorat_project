# Blue-Green Deployment

> Status: Reviewed — 2026-07-02

Production deployment strategy referenced from [04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md) "Rollback" and [10_DevOps/CI-CD.md](../10_DevOps/CI-CD.md) pipeline stage 7.

## Why Blue-Green (Not Just Rolling Updates)

[10_DevOps/Kubernetes.md](../10_DevOps/Kubernetes.md) already uses rolling updates for routine pod-level deploys within a service. Blue-Green operates one level up — at the release/version level — giving an instant, whole-service cutover and rollback capability that a rolling update alone doesn't provide as cleanly, which matters given how financially/safety-sensitive some services are (payments-service, safety-service).

## How It Works Per Service

1. New version ("Green") deployed alongside the current live version ("Blue") — both running simultaneously, Green receiving zero production traffic initially.
2. Automated smoke tests run against Green directly ([10_DevOps/CI-CD.md](../10_DevOps/CI-CD.md) stage 9).
3. Traffic is cut over from Blue to Green — either instantly or via a brief canary percentage, depending on the service's risk profile (payments-service and pricing-service default to canary-first given [11_Testing/TestingStrategy.md](../11_Testing/TestingStrategy.md) highest-priority classification; lower-risk services like notification-service can cut over directly).
4. Blue remains running, idle, for a defined bake period (e.g., 30 minutes) before decommissioning — this is what makes [Rollback.md](Rollback.md) fast: rolling back is re-pointing traffic to Blue, not redeploying.

## Database Migration Compatibility

Since Blue and Green run simultaneously against the same database during cutover, every migration must be backward-compatible with the previous version for the duration of the bake period — this is exactly why [05_Database/MigrationStrategy.md](../05_Database/MigrationStrategy.md) mandates additive-first migrations (new columns nullable, old code path still works) rather than atomic breaking changes.

## Canary Percentage for High-Risk Services

For payments-service and pricing-service specifically, Green initially receives a small percentage of live traffic (e.g., 5%), monitored against [Monitoring.md](Monitoring.md) error-rate and latency dashboards before ramping to 100% — given a bug in commission calculation or fare-floor enforcement has direct financial/trust consequences (BR-2, BR-7), catching it at 5% traffic exposure is meaningfully safer than a full instant cutover.

## Related

- [Rollback.md](Rollback.md) — the fast-revert mechanism this architecture enables
- [10_DevOps/CI-CD.md](../10_DevOps/CI-CD.md) — the pipeline that triggers this
- [05_Database/MigrationStrategy.md](../05_Database/MigrationStrategy.md) — the migration discipline this requires
