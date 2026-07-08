# Helm

> Status: Reviewed — 2026-07-02

Chart structure for deploying the 12 services onto the Kubernetes cluster ([Kubernetes.md](Kubernetes.md)), used by [CI-CD.md](CI-CD.md)'s deploy stages.

> **MVP note (ADR-010) *(added 2026-07-09)*.** At MVP one chart deploys **one release** (the modular monolith — [../04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md#adr-010-ship-as-a-modular-monolith-at-mvp-extractable-to-the-12-services-later)); the parameterized per-service chart here is the **extraction target**. The count and boundaries stand.

## Chart Structure

```
charts/
  zaroorat-service/          # Shared base chart, parameterized per service
    templates/
      deployment.yaml
      service.yaml
      hpa.yaml
      configmap.yaml
    values.yaml               # Defaults
  services/
    ride-service/
      values.yaml              # Overrides: image, replicas, resource limits
    pricing-service/
      values.yaml
    # ... one values.yaml per service, all consuming the shared zaroorat-service chart
  admin-console/
    values.yaml                # Different chart shape — static asset serving, not a FastAPI service
```

## Why a Shared Base Chart

Given all 12 backend services follow the identical internal structure ([09_Backend/FolderStructure.md](../09_Backend/FolderStructure.md)) and the identical Dockerfile pattern ([Docker.md](Docker.md)), their Kubernetes deployment shape is also identical modulo a handful of values (image tag, replica count, resource limits, environment variables). One parameterized chart avoids maintaining 12 near-duplicate Kubernetes manifests that would inevitably drift.

## Example values.yaml (ride-service)

```yaml
image:
  repository: zaroorat/ride-service
  tag: "1.2.0-a3f9c1e"
replicas: 3
resources:
  requests: { cpu: "250m", memory: "256Mi" }
  limits: { cpu: "500m", memory: "512Mi" }
env:
  DATABASE_URL: <from Secrets Manager, see Kubernetes.md>
  PRICING_SERVICE_URL: "http://pricing-service:8000"
autoscaling:
  enabled: true
  minReplicas: 3
  maxReplicas: 10
  targetCPUUtilization: 70
```

## Release Process

Each service's Helm release is versioned and deployed independently ([GitStrategy.md](GitStrategy.md) independent versioning principle) — `helm upgrade ride-service ./charts/zaroorat-service -f services/ride-service/values.yaml` as part of [CI-CD.md](CI-CD.md)'s per-service pipeline, not a single monolithic `helm upgrade` for everything.

## Environment-Specific Overrides

`values-staging.yaml` and `values-production.yaml` layer on top of each service's base `values.yaml` (lower replica counts and resource limits in Staging, matching the environment definitions in [04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md)).

## Rollback via Helm

`helm rollback` is the mechanism underlying [12_Deployment/Rollback.md](../12_Deployment/Rollback.md)'s automated rollback trigger from [CI-CD.md](CI-CD.md) — Helm's release history gives an immediate previous-known-good target without needing to reconstruct manifests manually.

## Related

- [Kubernetes.md](Kubernetes.md) — what these charts deploy onto
- [CI-CD.md](CI-CD.md) — what triggers `helm upgrade`
