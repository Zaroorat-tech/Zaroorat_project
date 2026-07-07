# Scaling

> Status: Reviewed — 2026-07-02

The concrete scaling plan implementing NFR-8 ([03_Requirements/NonFunctionalRequirements.md](../03_Requirements/NonFunctionalRequirements.md)) and the scalability path already described in [04_Architecture/HLD.md](../04_Architecture/HLD.md) — this document turns that architectural intent into an operational plan tied to the actual [00_Project_Overview/Roadmap.md](../00_Project_Overview/Roadmap.md) phases.

## Scaling Dimensions

| Dimension | Mechanism | Reference |
|---|---|---|
| Per-service horizontal scaling | Kubernetes HPA, CPU + custom latency metric | [10_DevOps/Kubernetes.md](../10_DevOps/Kubernetes.md) |
| Database read scaling | RDS read replicas (added if/when [05_Database/PartitionStrategy.md](../05_Database/PartitionStrategy.md) triggers are approached, not preemptively) | [05_Database/PartitionStrategy.md](../05_Database/PartitionStrategy.md) |
| Cache scaling | ElastiCache cluster mode (if a single-node Redis becomes a bottleneck) | [09_Backend/Caching.md](../09_Backend/Caching.md) |
| Geographic scaling | New zones added via configuration ([06_APIs/AdminAPI.md](../06_APIs/AdminAPI.md) zone config), not new infrastructure topology | [04_Architecture/HLD.md](../04_Architecture/HLD.md) "Scalability Path" |

## Scaling Timeline Tied to Roadmap

| Phase | Scaling Action |
|---|---|
| Phase 1 (Srinagar MVP) | Minimum viable replica counts (2 per service), per [10_DevOps/Terraform.md](../10_DevOps/Terraform.md) cost posture |
| Phase 2 (Break-even) | Scale based on real Srinagar load data from [12_Deployment/Monitoring.md](Monitoring.md) — first real-world validation of capacity assumptions |
| Phase 3 (Tourist corridors, before May 1) | Scale ride-service and pricing-service ahead of projected tourist-season load, validated via [11_Testing/LoadTesting.md](../11_Testing/LoadTesting.md) — this is the scaling event with a hard deadline, not a gradual ramp |
| Phase 4+ | Multi-region consideration only if geographic expansion (Jammu, Leh) demands it — explicitly not designed for prematurely, per [04_Architecture/HLD.md](../04_Architecture/HLD.md) |

## Scaling ride-service and pricing-service Specifically

These two services carry the tightest latency SLAs (NFR-1, NFR-3, NFR-4) and are called out for priority scaling attention in [04_Architecture/Microservices.md](../04_Architecture/Microservices.md), [10_DevOps/Kubernetes.md](../10_DevOps/Kubernetes.md), and [11_Testing/LoadTesting.md](../11_Testing/LoadTesting.md) consistently — this document doesn't introduce a new decision, it confirms these are the first two services to receive additional replicas/resources whenever a scaling trigger is hit.

## Scaling Signal Sources

Scaling decisions are driven by [Monitoring.md](Monitoring.md) dashboards (real production data) and [11_Testing/LoadTesting.md](../11_Testing/LoadTesting.md) results (pre-emptive validation ahead of known events like Phase 3 launch) — never by guesswork, and never scaled up "just in case" beyond what the cost posture in [10_DevOps/Terraform.md](../10_DevOps/Terraform.md) and the Month 9 break-even target ([00_Project_Overview/Goals.md](../00_Project_Overview/Goals.md)) can justify.

## Related

- [04_Architecture/HLD.md](../04_Architecture/HLD.md) — the architectural scalability design this operationalizes
- [11_Testing/LoadTesting.md](../11_Testing/LoadTesting.md) — how scaling readiness is validated
- [Monitoring.md](Monitoring.md) — the signal source for scaling decisions
