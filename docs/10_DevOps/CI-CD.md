# CI/CD

> Status: Reviewed — 2026-07-02

Continuous integration and deployment pipeline, referenced throughout this docs tree ([05_Database/MigrationStrategy.md](../05_Database/MigrationStrategy.md), [09_Backend/CodingGuidelines.md](../09_Backend/CodingGuidelines.md), [Docker.md](Docker.md)) — this document is where those references resolve to a concrete pipeline.

> **MVP note (ADR-010) *(added 2026-07-09)*.** At MVP there is **one pipeline for the one modular-monolith deployable** ([../04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md#adr-010-ship-as-a-modular-monolith-at-mvp-extractable-to-the-12-services-later)); the per-service, path-triggered pipelines described here are the **extraction target**. The count and boundaries stand — per-module pipelines arrive as modules are extracted.

## Pipeline Stages (Every PR)

```
1. Lint & Type Check       — per 09_Backend/CodingGuidelines.md
2. Unit Tests                — per 11_Testing/UnitTesting.md
3. Integration Tests          — per 11_Testing/IntegrationTesting.md, against a real Postgres in CI
4. Security Scan               — dependency vulnerabilities (07_Security/OWASP.md A06), secret scanning (07_Security/Secrets.md)
5. Build Docker Image            — per Docker.md, tagged with git SHA
6. Image Vulnerability Scan       — blocks merge on critical findings
```

PR cannot merge until all stages pass — no `--no-verify`, no manual override without an explicit, logged exception (matches the general project principle of not bypassing safety checks to make an obstacle go away).

## Pipeline Stages (On Merge to `main`)

```
1. All PR stages above, re-run against main
2. Push image to container registry
3. Deploy to Staging (automatic)
4. Run Database Migrations against Staging (05_Database/MigrationStrategy.md)
5. Smoke Tests against Staging
6. [Manual gate] Promote to Production
7. Deploy to Production (Blue-Green, see 12_Deployment/BlueGreen.md)
8. Run Database Migrations against Production
9. Post-deploy Smoke Tests
```

Production promotion requires an explicit manual gate, not fully automatic deployment — appropriate given the financial/safety stakes of this system and the small team size where a human sanity-check before production is cheap insurance.

## Migration Safety in CI/CD

Per [05_Database/MigrationStrategy.md](../05_Database/MigrationStrategy.md): migrations run automatically as part of the deploy pipeline against Staging/Production, never manually. Any migration touching financial/audit tables triggers the two-reviewer PR requirement from [GitStrategy.md](GitStrategy.md) before it can even reach this pipeline stage.

## Per-Service Independent Pipelines

Given 12 independently deployable services ([04_Architecture/Microservices.md](../04_Architecture/Microservices.md)), each service has its own pipeline triggered only by changes within its own directory — a pricing-service-only change doesn't rebuild/redeploy all 12 services, keeping deploy cycles fast and reducing the blast radius of any single pipeline run.

## Rollback

If post-deploy smoke tests fail, the pipeline automatically triggers rollback to the previous known-good image (see [12_Deployment/Rollback.md](../12_Deployment/Rollback.md)) rather than leaving a broken deploy live while a human investigates.

## Environment Promotion

Strictly Staging → Production, in that order, never direct-to-Production — matches the environment list in [04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md).

## Frontend Pipelines

- **Mobile apps** ([08_Frontend](../08_Frontend/)): CI builds and runs tests/type-checks on every PR; release builds (App Store/Play Store submission) are a separate, manually-triggered pipeline stage given app-store review lead time doesn't fit a continuous-deploy cadence.
- **Admin console:** follows the same automatic Staging → manual-gate → Production pattern as backend services, since it's a standard web deploy.

## Related

- [GitStrategy.md](GitStrategy.md) — branch/PR policy this pipeline enforces
- [12_Deployment/BlueGreen.md](../12_Deployment/BlueGreen.md), [Rollback.md](../12_Deployment/Rollback.md) — deployment mechanics this pipeline triggers
