# Zaroorat

> Status: Reviewed — 2026-07-02

Zaroorat is a ride-hailing platform built for Jammu & Kashmir — launching in Srinagar and expanding into the Valley's tourist corridors (Gulmarg, Pahalgam, Sonamarg). It connects riders with local drivers and taxi unions through a customer app, a driver app, and an admin console, with pricing and vehicle categories designed around how Kashmir's transport market actually works today, not a generic Uber-clone template.

## Start Here

| If you want to know... | Read |
|---|---|
| A file-by-file map of the whole docs tree | [INDEX.md](../INDEX.md) |
| What Zaroorat is and why it exists | [Vision.md](Vision.md) |
| What we're measuring ourselves against | [Goals.md](Goals.md) |
| What's in and out of scope for V1 (authoritative) | [ProjectScope.md](ProjectScope.md) + [RuleTraceabilityMatrix.md](../01_Business/RuleTraceabilityMatrix.md) |
| Where we're headed and when | [Roadmap.md](Roadmap.md) |
| Concrete delivery checkpoints | [Milestones.md](Milestones.md) |
| What a term means (union, zone, surge, etc.) | [Glossary.md](Glossary.md) |
| What changed in the architecture review | [ReviewRemediationLog.md](../ReviewRemediationLog.md) |
| How features are spec'd and built (SDD) | [specs/README.md](../specs/README.md) |

## Documentation Map

This `docs/` tree is organized as a full engineering design system, not ad-hoc notes. Each numbered folder owns one concern:

```
00_Project_Overview   Vision, goals, scope, roadmap (you are here)
01_Business           BRD, business rules, revenue/pricing/commission models
02_Product            PRD, features, user journeys, release plan
03_Requirements       Functional & non-functional requirements, user stories
04_Architecture       HLD, LLD, DDD, diagrams, ADRs
05_Database           ERD, schema, migration/backup strategy
06_APIs               Per-service API specs, OpenAPI, Postman collection
07_Security           AuthN/AuthZ, RBAC, encryption, threat model
08_Frontend           React Native (customer/driver) + React Admin architecture
09_Backend            FastAPI service architecture and conventions
10_DevOps             Docker, CI/CD, IaC, Kubernetes
11_Testing            Test strategy across unit/integration/perf/security
12_Deployment         AWS deployment, blue-green, rollback, monitoring
13_Operations         Runbooks, incident response, disaster recovery
diagrams/             HLD/LLD/ERD/sequence/class/deployment/network/C4 assets
specs/                Per-feature Spec-Driven-Development specs (compose the above)
```

Cross-cutting docs at the `docs/` root: [INDEX.md](../INDEX.md) (full file map), [ReviewRemediationLog.md](../ReviewRemediationLog.md) (review history). Authoritative scope: [01_Business/RuleTraceabilityMatrix.md](../01_Business/RuleTraceabilityMatrix.md).

## Build Order

Documents are written in dependency order — each layer assumes the ones above it are settled:

1. Vision & Scope *(this folder — in progress)*
2. Business Requirements (BRD)
3. Product Requirements (PRD)
4. Functional & Non-Functional Requirements
5. Domain-Driven Design (DDD)
6. High-Level Design (HLD) → Low-Level Design (LLD)
7. Database Design & ERD
8. API Specifications (OpenAPI)
9. Security Architecture
10. Frontend Architecture (React Native + React Admin)
11. Backend Architecture (FastAPI)
12. Infrastructure & DevOps
13. Testing Strategy
14. Deployment & Operations

## Status Legend

Every doc in this tree carries a status line at the top:

- `Not started` — placeholder only
- `Draft v1` — first real content, not yet reviewed
- `Reviewed` — checked against current product/architecture decisions
- `Stable` — safe to build against; changes require an ADR or explicit sign-off
