# Deployment Architecture

> Status: Reviewed — 2026-07-02

How [Microservices.md](Microservices.md)'s 12 services and 3 frontends actually get deployed and run. Full infra tooling detail lives in [10_DevOps](../10_DevOps/) and [12_Deployment](../12_Deployment/); this document is the architectural view of deployment topology.

> **MVP note (ADR-010) *(added 2026-07-09)*.** The MVP ships as a **single modular-monolith deployable** ([ArchitectureDecisionRecord.md](ArchitectureDecisionRecord.md#adr-010-ship-as-a-modular-monolith-at-mvp-extractable-to-the-12-services-later)); the multi-service topology here is the **extraction target**. The 12 boundaries are retained as modules — the count stands, the multi-deploy topology is deferred to when a module's scaling/cadence justifies extraction.

> Revised 2026-07-03: topology updated for the geography-, location-, and support-service additions, PostGIS on RDS, Redis GEO on ElastiCache, and the outbox relay. See [Microservices.md](Microservices.md).

## Deployment Topology (Phase 1 — Srinagar MVP)

```mermaid
graph TD
    subgraph "AWS - ap-south-1 (Mumbai, nearest region)"
        subgraph "Kubernetes Cluster (default-deny NetworkPolicies)"
            IG[Ingress / API Gateway]
            S1[identity-service]
            S2[ride-service]
            S3[pricing-service]
            S4[payments-service]
            S5[driver-service]
            S6[partner-service]
            S7[safety-service]
            S8[notification-service]
            S9[admin-gateway]
            S10[geography-service]
            S11[location-service]
            S12[support-service]
            RELAY[Outbox Relay]
        end
        RDS[(RDS PostgreSQL + PostGIS - Multi-AZ)]
        REDIS[(ElastiCache Redis - GEO + cache)]
        MQ[(Managed Event Bus)]
        CDN[CloudFront - Admin Console static assets]
    end

    Mobile[Customer/Driver Apps] --> IG
    Browser[Admin Console] --> CDN
    CDN --> IG
    IG --> S1 & S2 & S3 & S4 & S5 & S6 & S7 & S9 & S10 & S11 & S12
    S1 & S2 & S3 & S4 & S5 & S6 & S7 & S9 & S10 & S11 & S12 --> RDS
    S2 & S3 & S11 --> REDIS
    RELAY --> MQ
    MQ --> S8 & S4 & S6 & S5
    Mobile -->|"location pings (2-5s)"| IG --> S11
```

**Region choice:** ap-south-1 (Mumbai) is the nearest AWS region to Jammu & Kashmir with full service availability — minimizes latency for the 2-second booking confirmation target (NFR-1) while acknowledging no AWS region is physically close to Srinagar itself. **Data residency:** ap-south-1 keeps rider/driver PII and payment data in-India (RBI localization / DPDP); the DR secondary region must also be an Indian region (see [13_Operations/DisasterRecovery.md](../13_Operations/DisasterRecovery.md)).

**Network segmentation:** the cluster runs default-deny NetworkPolicies; payments-service accepts connections only from ride-service and admin-gateway (plus its event-bus subscriptions), making the segmentation claim in [07_Security/PCI.md](../07_Security/PCI.md) enforced rather than aspirational — see [10_DevOps/Kubernetes.md](../10_DevOps/Kubernetes.md).

**Publish path:** services no longer write to the event bus directly in-band — each writes to its `outbox` table transactionally, and the Outbox Relay publishes to the bus (see [EventArchitecture.md](EventArchitecture.md)), which is why the relay, not the services, points at MQ above.

## Why Kubernetes, Not Simple VM/Container Hosting

Given [Microservices.md](Microservices.md)'s explicit intent to scale independently per service (pricing-service and ride-service need tighter latency SLAs and may need more replicas than partner-service), Kubernetes gives per-service autoscaling and rolling deploys without operational complexity growing linearly with service count. See [10_DevOps/Kubernetes.md](../10_DevOps/Kubernetes.md) for cluster configuration and [Helm.md](../10_DevOps/Helm.md) for per-service chart structure.

## Environments

| Environment | Purpose | Notes |
|---|---|---|
| **Local** | Developer machines | Docker Compose (see [10_DevOps/DockerCompose.md](../10_DevOps/DockerCompose.md)) mirrors service topology at small scale |
| **Staging** | Pre-production validation | Full topology above, lower replica counts; used for the Release 0.x gate in [02_Product/ReleasePlan.md](../02_Product/ReleasePlan.md) |
| **Production** | Live traffic | Full topology, Multi-AZ RDS, autoscaling enabled |

## Connectivity-Resilience Deployment Considerations

Since the *client-side* connectivity problem (hill-station 2G/3G) can't be solved by backend deployment choices, this document's job is ensuring the **backend never becomes the bottleneck**: API Gateway timeouts are tuned generously enough to accommodate slow mobile uplinks without prematurely failing requests that would otherwise succeed (supports NFR-6, FR-39).

## Scaling Path to Multi-Zone (Phase 3)

Per [HLD.md](HLD.md) scalability path: Phase 3 tourist-corridor expansion adds no new deployment topology — same region, same services, additional Zone configuration data. Replica counts for pricing-service, ride-service, and location-service (whose write volume scales with active-driver count, not ride count) scale up ahead of the May 1 launch deadline ([00_Project_Overview/Roadmap.md](../00_Project_Overview/Roadmap.md)) based on projected tourist-season load, validated via load testing (see [11_Testing/LoadTesting.md](../11_Testing/LoadTesting.md)).

## Rollback

Deployment rollback procedure (blue-green, versioned rollback) is owned by [12_Deployment/BlueGreen.md](../12_Deployment/BlueGreen.md) and [Rollback.md](../12_Deployment/Rollback.md) — not duplicated here.
