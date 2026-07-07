# High-Level Design (HLD)

> Status: Reviewed — 2026-07-02

System-wide architecture. Builds on [DDD.md](DDD.md) (domain boundaries) and [Microservices.md](Microservices.md) (service list); detailed per-service design lives in [LLD.md](LLD.md).

## System Context

```
                    ┌─────────────────┐
                    │   Customer App   │  (React Native)
                    └────────┬─────────┘
                             │
┌─────────────────┐         │         ┌──────────────────┐
│   Driver App     │────────┼─────────│   Admin Console   │  (React Admin)
│  (React Native)  │        │         └──────────────────┘
└──────────────────┘        │
                             ▼
                    ┌─────────────────┐
                    │   API Gateway    │
                    └────────┬─────────┘
                             │
        ┌────────────────────┼────────────────────┐
        ▼                    ▼                     ▼
  identity-service     ride-service          pricing-service
        │                    │                     │
        │              ┌─────┴─────┐               │
        ▼              ▼           ▼               ▼
  driver-service  payments-service  safety-service  partner-service
                             │
                             ▼
                    notification-service
                             │
                             ▼
                    admin-gateway (read APIs → Admin Console)

        All services ──► PostgreSQL (per-service schemas, see 05_Database)
        All services ──► Event Bus (async domain events, see EventArchitecture.md)
```

## Tech Stack

| Layer | Choice | Rationale |
|---|---|---|
| Backend services | FastAPI (Python) | Matches [09_Backend](../09_Backend/) conventions; async-first, good fit for I/O-bound ride/dispatch workloads |
| Mobile apps | React Native | Single codebase for Customer + Driver apps, matches [08_Frontend](../08_Frontend/) |
| Admin console | React Admin | Fast to build CRUD-heavy admin tooling per [02_Product/AdminJourney.md](../02_Product/AdminJourney.md) |
| Database | PostgreSQL | Relational integrity for ledger/commission correctness (BR-7, BR-8); one schema per service |
| Event Bus | AWS MSK (managed Kafka), MSK Serverless at Phase 1 — [ADR-008](ArchitectureDecisionRecord.md) | Decouples services per [Microservices.md](Microservices.md) async communication; Kafka partition/ordering semantics assumed by [EventArchitecture.md](EventArchitecture.md) |
| Cache | Redis | Zone/pricing config caching, driver-location hot path |
| API Gateway | Single entry point | Auth enforcement, request routing, rate limiting |
| Infra | AWS (see [12_Deployment/AWS.md](../12_Deployment/AWS.md)) | Containerized via Docker/Kubernetes, see [10_DevOps](../10_DevOps/) |

## Key Architectural Decisions (Summary — full ADRs in [ArchitectureDecisionRecord.md](ArchitectureDecisionRecord.md))

- **ADR-001:** Microservices over monolith for Payments/Pricing isolation, coarse-grained elsewhere
- **ADR-002:** Event-driven communication for cross-context side effects (notifications, safety alerts) to avoid synchronous coupling that would violate connectivity-resilience goals
- **ADR-003:** PostgreSQL over NoSQL as the default store, given the ledger/commission correctness requirements outweigh flexible-schema benefits
- **ADR-004:** Mobile apps built offline-tolerant, not offline-first, at MVP (matches [00_Project_Overview/ProjectScope.md](../00_Project_Overview/ProjectScope.md) explicit non-goal)

## Connectivity Resilience in the Architecture

Given NFR-6/NFR-17/FR-39/FR-40, the architecture treats degraded connectivity as a first-class concern rather than an edge case:

- Mobile apps queue critical writes (booking confirmation, SOS, status updates) locally and sync with retry/backoff.
- The API Gateway and ride-service support idempotent request handling so a retried request from a flaky connection doesn't create duplicate rides (ES-16 relates).
- SMS fallback (via notification-service) exists specifically for hill-station zones where push delivery cannot be confirmed (NFR-18).

## Scalability Path

Per NFR-8: Phase 1 runs all services in a single AWS region serving Srinagar. Concrete load math (location-ingest as the dominant driver, and the point at which regional scale-out becomes a hyperscale re-architecture) is in [CapacityModel.md](CapacityModel.md). Phase 3 (tourist corridors) adds no new services — it adds Zone configuration in pricing-service and Geography data, validating the "scale without rewrite" goal. Multi-region (Jammu, Leh, Phase 4+) would be the first point requiring real architectural extension (data residency/latency), explicitly deferred and not designed for prematurely.

## Security Boundaries

Enforced at the API Gateway (authN) and per-service (authZ via RBAC, see [07_Security/RBAC.md](../07_Security/RBAC.md)). Full detail in [07_Security](../07_Security/); this HLD's obligation is ensuring service boundaries don't make security enforcement harder — e.g., admin-gateway has no direct write path to any service's database, only through each context's own authorized API.

## Open Architecture Questions

- ~~Exact event bus technology selection (Kafka vs. managed alternative)~~ **Resolved *(2026-07-05)*:** **AWS MSK (managed Kafka)**, starting on MSK Serverless to keep ops burden low at MVP — chosen because [EventArchitecture.md](EventArchitecture.md) already relies on Kafka partition/ordering semantics and the Phase-2 analytics path assumes Kafka. See [ADR-008](ArchitectureDecisionRecord.md).
- ~~Whether ride-matching runs as a stateful in-memory process within ride-service or as a separate dispatch worker~~ **Resolved *(2026-07-03)*:** a **stateless dispatch worker** backed by Redis locks + `ride_offers` as durable offer state, horizontally scalable and partitionable by zone — see [Microservices.md § Dispatch / Matching Design](Microservices.md). Benchmarked as correct for regional scale in [IndustryBenchmark.md § 2](IndustryBenchmark.md).
