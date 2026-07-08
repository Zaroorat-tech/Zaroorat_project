# Backend Folder Structure

> Status: Reviewed — 2026-07-04 · updated 2026-07-09 for ADR-010

> **ADR-010 reframes this doc *(added 2026-07-09)*.** The MVP ships as a **modular monolith**, not 12 deployed services ([04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md#adr-010-ship-as-a-modular-monolith-at-mvp-extractable-to-the-12-services-later)). The **[Per-Service Layout](#per-service-layout)** below is the **extraction target** — the shape each module takes when it is lifted out to its own service. **[What's built today](#mvp-layout--modular-monolith-adr-010)** is the module layout under a single `app/`. The two are deliberately isomorphic: the layers map 1:1, so extraction is a move, not a rewrite.

## Per-Service Layout

> This is the **extraction target** (one deployed service per bounded context), not the current MVP layout — see [MVP Layout](#mvp-layout--modular-monolith-adr-010). *(scope note added 2026-07-09)*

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

Truly shared code — `ZarooratError` and the ZRT error catalog ([ExceptionHandling.md](ExceptionHandling.md)), the event envelope, the base client, logging config, plus reusable domain utilities (`money`, `geo`, `timeutil`) — ships as a **versioned internal package** (`libs/zaroorat_shared`), not a copied `shared/` folder per service, so the identical-across-services guarantee can't drift by copy-paste. *(added 2026-07-04; utilities noted 2026-07-09)*

## MVP Layout — Modular Monolith (ADR-010)

*(added 2026-07-09; modules expanded to per-layer folders 2026-07-09)* What is built today: **one FastAPI app** (`app/`) with **one module per bounded context** under `app/modules/`. The 11 module names are exactly the 11 service boundaries + `app/admin/` ([ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md#adr-010-ship-as-a-modular-monolith-at-mvp-extractable-to-the-12-services-later)). Each module carries the **full per-layer folder layout below, identical across all 11 modules**, so any engineer navigates any module without relearning it. The layout is deliberately a **superset** of the per-service `services/` internals — it splits business logic into `application/` (orchestration) + `domain/` (pure rules) and makes `mapper/`, `validators/`, `permissions/` explicit — so extraction to a standalone service is a *lift, not a reshape*: the module's folders move out intact, `public.py` callers become HTTP clients, and the in-process dispatcher becomes Kafka.

```
app/
  main.py                  # THE single FastAPI app factory + lifespan (ADR-010)
  api/
    v1/                    # versioned router aggregator — mounts module routers under /api/v1
  core/                    # framework wiring ONLY — config, db, dependencies, exceptions,
                           #   observability, security (same role as per-service core/)
  events/                  # in-process, crash-safe event delivery (replaces Kafka at MVP)
    dispatcher.py          #   the outbox relay's dispatch() — swapped for a Kafka producer on extraction
    outbox.py
  admin/                   # admin surface (router/service/schemas)
  modules/
    <name>/                # one per bounded context: identity, driver, partner, geography,
                           #   location, ride, pricing, payments, safety, notification, support
      api/                 # thin HTTP layer — no business logic
        router.py          #   endpoints, mounted under /api/v1 via app.api.v1
        dependencies.py    #   route-scoped FastAPI dependencies
      application/         # use-case orchestration, transactions, event publishing
        <name>_service.py
      domain/              # pure business rules — no I/O, no framework imports
        entities.py
        value_objects.py
        services.py        #   domain services
      repository/          # data access — this module's schema only
        <name>_repository.py
      models/              # SQLAlchemy ORM, matching 05_Database/Schema.md
        <name>_model.py
      schemas/             # Pydantic DTOs, matching 06_APIs
        request.py
        response.py
        internal.py        #   internal/cross-layer — never exposed over HTTP
      mapper/              # ORM <-> domain <-> DTO conversions
        <name>_mapper.py
      validators/          # request/domain validation rules
        <name>_validator.py
      permissions/         # authorization checks for this module's actions
        <name>_permission.py
      events/              # domain event payloads + publish/consume (transactional outbox)
      tasks/               # background workers + scheduled jobs (in-process dispatcher at MVP)
      tests/               # this module's unit/integration tests
      enums.py             # authoritative domain enums (e.g. BR-56 ride lifecycle)
      constants.py         # module-local constants
      exceptions.py        # module-local exceptions (map to ZRT codes)
      public.py            # the ONLY surface other modules may import (the extraction seam)
      README.md            # module overview + layer map
      FLOW.md              # the module's primary request/event flow
tests/                     # unit/ · integration/ · contract/  (repo-level, not per-module)
alembic/                   # migrations (05_Database/MigrationStrategy.md)
libs/zaroorat_shared/      # the versioned shared package (errors, envelope, clients, middleware, utils)
```

**Layer mapping (monolith module → extraction target).** Each module folder maps to the standalone-service layer it becomes on extraction; nothing is dropped:

| Monolith module (`app/modules/<name>/`) | Per-Service Layout |
|---|---|
| `api/router.py` + `api/dependencies.py` | `api/v1/<resource>.py` (composed via `app/api/v1/` today) |
| `application/` + `domain/` | `services/` (orchestration + pure rules, kept split) |
| `repository/`, `models/`, `enums.py` | `repositories/`, `models/`, `enums/` |
| `schemas/` (request/response/internal) + `events/` | `schemas/api/` + `schemas/events/` |
| `mapper/`, `validators/`, `permissions/` | carried in as-is (module-level detail the per-service sketch elided) |
| `tasks/` | `workers/` + `jobs/` |
| `public.py` **in-process facade** | `clients/` (extraction swaps the caller for an HTTP client) |
| module `events/` + shared `app/events/` (dispatcher + outbox relay) | `events/` publishers/consumers/`outbox.py` |
| `libs/zaroorat_shared/middleware/` | `middleware/` (reused unchanged) |
| `app/core/` (single set) | per-service `core/` |
| module `tests/` + repo-level `tests/` (contract), one `alembic/`, one `app/main.py` | per-service `tests/`, `alembic/`, `main.py` |

The layer **responsibilities and import rules below apply unchanged** — a module's `application/`/`domain/` code still never touches another module's `repository/`/`models/`; the only legal cross-module path is `public.py`, which is the monolith's stand-in for the `clients/` boundary.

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
