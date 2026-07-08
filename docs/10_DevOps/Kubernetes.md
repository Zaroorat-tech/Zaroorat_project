# Kubernetes

> Status: Reviewed — 2026-07-02

Cluster configuration for running the 12 services from [04_Architecture/Microservices.md](../04_Architecture/Microservices.md), provisioned via [Terraform.md](Terraform.md), packaged via [Helm.md](Helm.md), on the topology described in [04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md).

> **MVP note (ADR-010) *(added 2026-07-09)*.** At MVP the cluster runs **one Deployment** (the modular monolith — [../04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md#adr-010-ship-as-a-modular-monolith-at-mvp-extractable-to-the-12-services-later)); the 12-Deployment topology here is the **extraction target**. The count and boundaries stand; per-service Deployments arrive as modules are extracted.

## Why Kubernetes

Already justified in [04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md) "Why Kubernetes, Not Simple VM/Container Hosting" — this document covers the concrete configuration, not the rationale.

## Namespace Structure

```
zaroorat-staging/
zaroorat-production/
```

One namespace per environment, not per service — the 12 services are related enough (shared event bus, shared RDS instance at Phase 1-3 scale per [05_Database/Schema.md](../05_Database/Schema.md) deployment note) that namespace-per-service would add isolation overhead without a corresponding benefit at this scale.

## Network Policies (East-West Segmentation) *(added 2026-07-03, review finding S-1)*

A single namespace does **not** mean a flat network. A **default-deny** NetworkPolicy is applied per environment: no pod may reach another pod unless an explicit policy allows the specific source→destination. This is what makes the "payments-service is network-segmented" claim in [07_Security/PCI.md](../07_Security/PCI.md) actually true.

| Destination | Allowed sources only |
|---|---|
| payments-service | ride-service, admin-gateway (+ event-bus consumers it subscribes to) |
| RDS (per-schema) | the owning service only |
| event bus | declared publishers/consumers only |
| location-service | ride-service (dispatch), driver apps via Ingress |

Internal calls additionally carry a short-lived per-service identity token verified by the callee (see [07_Security/Authorization.md](../07_Security/Authorization.md) "Internal Service-to-Service Authentication"). A service mesh with automatic mTLS is the Phase-2 hardening step.

## Per-Service Deployment Configuration

| Setting | Default | Notes |
|---|---|---|
| Replicas | 2 (minimum, for availability) | ride-service and pricing-service scale higher given tighter latency SLAs (NFR-1, NFR-3, NFR-4) — see [04_Architecture/Microservices.md](../04_Architecture/Microservices.md) |
| Resource requests/limits | Set per-service based on load testing | Prevents one service's traffic spike from starving others on shared nodes |
| Liveness/readiness probes | `/health` endpoint on every service | A service failing readiness is removed from load balancing automatically, not left serving degraded requests |
| Horizontal Pod Autoscaler | Enabled, CPU + custom latency metric | Scales ride-service/pricing-service ahead of tourist-season load per [00_Project_Overview/Roadmap.md](../00_Project_Overview/Roadmap.md) Phase 3 |

## Rolling Deployments

Standard Kubernetes rolling update strategy (not recreate) for routine deploys — old pods stay serving until new pods pass readiness checks, ensuring zero-downtime deploys consistent with the migration safety principle in [05_Database/MigrationStrategy.md](../05_Database/MigrationStrategy.md).

## Ingress / API Gateway

The API Gateway ([04_Architecture/HLD.md](../04_Architecture/HLD.md)) runs as an Ingress controller (or a dedicated Gateway deployment) routing to each service, enforcing authentication ([07_Security/JWT.md](../07_Security/JWT.md)) at this single entry point before requests reach any service.

## Secrets Integration

Kubernetes pods retrieve secrets from AWS Secrets Manager via IAM roles for service accounts (IRSA), not Kubernetes `Secret` objects populated manually — consistent with [07_Security/Secrets.md](../07_Security/Secrets.md) "no standing access" principle, scoped per-service.

## Monitoring Integration

Every pod exposes metrics consumed by the monitoring stack in [12_Deployment/Monitoring.md](../12_Deployment/Monitoring.md) — cluster-level and per-service dashboards both matter, since a cluster-wide issue (e.g., node pressure) and a single-service issue (e.g., pricing-service latency regression) require different response paths.

## Related

- [Helm.md](Helm.md) — how service deployments are templated and released
- [Terraform.md](Terraform.md) — how the cluster itself is provisioned
- [12_Deployment/BlueGreen.md](../12_Deployment/BlueGreen.md) — production deployment strategy layered on top of this
