# Backend Folder Structure

> Status: Reviewed — 2026-07-04

Standard folder layout applied identically across all 12 FastAPI services in [04_Architecture/Microservices.md](../04_Architecture/Microservices.md), so any engineer can navigate any service without relearning structure — referenced by [04_Architecture/ComponentDiagram.md](../04_Architecture/ComponentDiagram.md) "Standard FastAPI Service Internal Components."

## Per-Service Layout

```
<service-name>/
  app/
    api/                # FastAPI routers — thin, no business logic (see CodingGuidelines.md)
      v1/               # grouped BY RESOURCE, not by role — role is an auth/gateway concern
        rides.py
        ...
    services/            # Business logic & orchestration ONLY (ServiceArchitecture.md)
      ride_service.py
    workers/             # Long-running consumers/dispatchers — distinct scaling/latency profile *(added 2026-07-04)*
      dispatch_worker.py
    repositories/         # Data access layer (RepositoryPattern.md)
      ride_repository.py
    clients/              # Outbound calls to other services / external providers *(added 2026-07-04)*
      base.py             #   shared timeout/retry/circuit-breaker (ServiceArchitecture.md)
      pricing_client.py
      driver_eligibility_client.py
    models/                # SQLAlchemy ORM models, matching 05_Database/Schema.md — no logic, no inline enums
      ride.py
    schemas/               # Pydantic schemas, matching 06_APIs specs
      api/                 #   request/response DTOs
        ride_schemas.py
      events/              #   event payload contracts — separate change cadence *(added 2026-07-04)*
        ride_events.py
    events/                 # Event publisher/consumer (04_Architecture/EventArchitecture.md)
      publishers.py
      consumers.py
      outbox.py             #   transactional outbox relay (EventArchitecture.md) *(added 2026-07-04)*
    enums/                  # Shared domain enums — BR-56 ride lifecycle, payment states *(added 2026-07-04)*
      ride_status.py
    middleware/             # Request pipeline: request_id, auth/JWT, logging, metrics *(added 2026-07-04)*
      request_context.py
      auth.py
    core/                   # Framework wiring ONLY — config, DI, exceptions, observability setup
      config.py
      dependencies.py       #   DI container wiring (DependencyInjection.md)
      exceptions.py
      observability.py      #   Prometheus + OpenTelemetry + structured logging setup *(added 2026-07-04)*
    jobs/                    # Background/scheduled jobs (BackgroundJobs.md) — only in services that need them
  tests/
    unit/
    integration/
    contract/                 # Consumer-driven contracts for clients/ + event schemas *(added 2026-07-04)*
  alembic/                    # Migrations (05_Database/MigrationStrategy.md)
  main.py                      # FastAPI app factory + lifespan (startup/shutdown)
  Dockerfile
  pyproject.toml
```

Truly shared code — `ZarooratError` and the ZRT error catalog ([ExceptionHandling.md](ExceptionHandling.md)), the event envelope, the base client, logging config — ships as a **versioned internal package** (`libs/zaroorat_shared`), not a copied `shared/` folder per service, so the identical-across-12-services guarantee can't drift by copy-paste. *(added 2026-07-04)*

## Why This Structure

Mirrors the component layout in [04_Architecture/ComponentDiagram.md](../04_Architecture/ComponentDiagram.md) (API → Service → Repository, plus Event Publisher/Consumer and the outbound `clients/` layer) exactly — the folder structure is not a separate design decision, it's the filesystem representation of the architecture already agreed there. `services/` never imports directly from `repositories/` of a *different* service, and never imports another service's `models/`; all cross-service traffic goes through `clients/` per [ServiceArchitecture.md](ServiceArchitecture.md) — consistent with the data-ownership rule in [04_Architecture/Microservices.md](../04_Architecture/Microservices.md). *(clients/ layer made explicit 2026-07-04)*

## Layer Responsibilities

| Layer | Responsibility | Must Not Do |
|---|---|---|
| `api/` | Request validation (via `schemas/`), call into `services/`, map results to HTTP responses | Contain business logic, direct DB queries |
| `services/` | Business logic, orchestration, event publishing | Know about HTTP (no `Request`/`Response` objects), raw SQL, host long-running workers |
| `workers/` | Long-running consumers/dispatchers with their own concurrency/latency profile *(added 2026-07-04)* | Request-scoped business logic |
| `repositories/` | Data access, query construction | Business logic, validation |
| `clients/` | The **only** legal path to another service or external provider; owns timeout/retry/circuit-breaker *(added 2026-07-04)* | Import another service's code, query its DB, hold business logic |
| `models/` | ORM table definitions | Business logic, defining enums inline (import from `enums/`) |
| `schemas/` | Request/response shape + validation (`api/`); event payload contracts (`events/`) | Persistence logic |
| `enums/` | Authoritative domain enums (BR-56 lifecycle, payment states) *(added 2026-07-04)* | Business logic |
| `middleware/` | Cross-cutting request pipeline (`request_id`, auth, logging, metrics) *(added 2026-07-04)* | Business logic, DB access |

## Service-Specific Additions

Some services have folders beyond the standard set where their domain genuinely requires it — e.g., `pricing-service` has a `calculation/` module for the fare pipeline ([04_Architecture/LLD.md](../04_Architecture/LLD.md)), `payments-service` has a `ledger/` module given the append-only ledger's distinct handling requirements ([05_Database/AuditTables.md](../05_Database/AuditTables.md)). These additions still nest under `services/` or as siblings following the same layering discipline, not as an excuse to bypass it.

## Related

- [ServiceArchitecture.md](ServiceArchitecture.md) — what belongs in `services/`
- [RepositoryPattern.md](RepositoryPattern.md) — what belongs in `repositories/`
- [CodingGuidelines.md](CodingGuidelines.md) — style/conventions within each layer
