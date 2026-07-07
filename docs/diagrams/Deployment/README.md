# Deployment Diagrams

> Source of truth: [04_Architecture/DeploymentArchitecture.md](../../04_Architecture/DeploymentArchitecture.md) and [12_Deployment/AWS.md](../../12_Deployment/AWS.md). Exported Mermaid source for rendering.

## Production Topology (Phase 1 — Srinagar MVP)

```mermaid
graph TD
    subgraph "AWS - ap-south-1 (Mumbai, nearest region)"
        subgraph "Kubernetes Cluster (EKS)"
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
        end
        RDS[(RDS PostgreSQL - Multi-AZ)]
        REDIS[(ElastiCache Redis)]
        MQ[(Managed Event Bus)]
        CDN[CloudFront - Admin Console static assets]
    end

    Mobile[Customer/Driver Apps] --> IG
    Browser[Admin Console] --> CDN
    CDN --> IG
    IG --> S1 & S2 & S3 & S4 & S5 & S6 & S7 & S8 & S9
    S1 & S2 & S3 & S4 & S5 & S6 & S7 & S9 --> RDS
    S2 & S3 --> REDIS
    S2 & S4 & S5 & S6 & S7 --> MQ
    MQ --> S8
```

## Blue-Green Cutover (Per-Service Release)

```mermaid
graph LR
    subgraph "Before Cutover"
        Blue1[Blue - live, 100% traffic]
        Green1[Green - new version, 0% traffic]
    end
    subgraph "During Canary (payments/pricing only)"
        Blue2[Blue - 95% traffic]
        Green2[Green - 5% traffic, monitored]
    end
    subgraph "After Cutover"
        Blue3[Blue - idle, bake period]
        Green3[Green - 100% traffic]
    end
    Blue1 --> Blue2 --> Blue3
    Green1 --> Green2 --> Green3
```

See [12_Deployment/BlueGreen.md](../../12_Deployment/BlueGreen.md) for the full procedure and [Rollback.md](../../12_Deployment/Rollback.md) for how this enables fast reversion.

## Related

- [12_Deployment/AWS.md](../../12_Deployment/AWS.md) — full AWS service inventory
- [diagrams/Network/](../Network/) — VPC/network-level detail beneath this topology
