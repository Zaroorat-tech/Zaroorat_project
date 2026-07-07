# Zaroorat Ride — Monorepo

Ride-hailing platform for Jammu & Kashmir (Srinagar + tourist corridors). This repo holds the
**pre-development design set** under [`docs/`](docs/) and the **application scaffold** below.
The design is authoritative — start from [docs/INDEX.md](docs/INDEX.md) and the per-feature
specs in [docs/specs/](docs/specs/). Nothing here is business logic yet; the tree is the
production-ready shape the build sub-plans (`docs/specs/<feature>/T-*.build.md`) fill in.

> **Architecture: modular monolith (ADR-010).** The design docs describe 12 microservices;
> for the Srinagar MVP we ship them as **one deployable FastAPI app** whose internal modules
> map 1:1 to those services and keep their own DB schemas — so it stays **extractable** to
> microservices later without a rewrite. See [ADR-010](docs/04_Architecture/ArchitectureDecisionRecord.md).

**Stack:** FastAPI (Python 3.12) · PostgreSQL 16 + PostGIS (one DB, per-module schemas) · Redis ·
S3/MinIO · React Native (Expo) · React Admin · Docker / Kubernetes (Helm) · Terraform on AWS `ap-south-1`.
Kafka/MSK is deferred at MVP — domain events run through an in-process dispatcher.

## Layout

```
zaroorat/
├── docs/                     # Authoritative design set (14 domains + specs) — see docs/INDEX.md
├── app/                      # THE application (one deployable FastAPI monolith — ADR-010)
│   ├── main.py               #   single app factory: mounts every module router, one middleware chain
│   ├── core/                 #   config · db (one engine) · dependencies · exceptions · observability
│   ├── events/               #   in-process event dispatcher + transactional-outbox relay
│   ├── modules/              #   one module per bounded context (== the old services)
│   │   ├── identity/         #     OTP auth, tokens, RBAC role storage
│   │   ├── ride/             #     Ride lifecycle, dispatch worker, BR-56 state machine
│   │   ├── pricing/          #     Fare calc, zone rate config, fare-floor enforcement
│   │   ├── payments/         #     Payment capture, commission ledger, payout runs
│   │   ├── driver/           #     Verification, vehicles, availability gate
│   │   ├── partner/          #     Union/partner profiles, agreements, attribution
│   │   ├── safety/           #     SOS, live trip share, ratings
│   │   ├── notification/     #     Push + SMS-fallback delivery
│   │   ├── geography/        #     PostGIS zone boundaries (versioned), geofenced routes
│   │   ├── location/         #     High-freq driver-location ingest, Redis GEO nearest
│   │   └── support/          #     Support tickets, SLA/escalation, disputes
│   └── admin/                #   Aggregated RBAC admin API + maker-checker/audit (was admin-gateway)
├── alembic/                  # ONE migration tree — creates/manages every module schema
├── libs/
│   └── zaroorat_shared/      # Versioned shared lib: errors/ZRT catalog, event envelope,
│                             #   base client, observability, request-id + JWT middleware  ✅ implemented
├── frontend/                 # JS monorepo (docs/08_Frontend/FolderStructure.md)
│   ├── apps/                 #   customer-app · driver-app (React Native) · admin-console (React Admin)
│   └── packages/             #   ui-kit · api-client · domain-types · offline-sync
├── infra/                    # helm/ · k8s/ · terraform/ (one app Deployment now, not 12)
├── tests/                    # unit · integration · contract (app-level)
├── docker-compose.yml        # Local dev: postgres+postgis, redis, minio, app
├── Dockerfile · pyproject.toml · alembic.ini · Makefile · .env.example
```

## Module internal layout & the extraction seam

Every module under `app/modules/` follows the layering from
[docs/09_Backend/FolderStructure.md](docs/09_Backend/FolderStructure.md):

```
modules/<name>/
  router.py       # collects this module's api/ routers → mounted by app.main
  public.py       # the ONLY surface other modules may import (the extraction seam)
  api/            # FastAPI routers (thin — no business logic)
  services/       # Business logic & orchestration
  repositories/   # Data access (append-only tables have no update/delete)
  models/         # SQLAlchemy models, __table_args__={"schema": "<name>"} — NO cross-schema FKs
  schemas/        # Pydantic DTOs + event contracts
  events/         # publishers · consumers (via the in-process dispatcher / outbox)
  enums/          # Domain enums (BR-56 lifecycle, payment states)
  workers/ jobs/  # only where the domain needs them (ride dispatch, payments payout, …)
```

**The rule that keeps it modular:** a module calls another module **only** through that
module's `public.py` (in-process) — never by importing its `repositories`/`models`. That's the
same boundary the microservices design drew with REST/events, so any module can be lifted back
out into its own service later by swapping its `public.py` callers for a client and its
in-process event handlers for Kafka consumers.

## Getting started

```bash
cp .env.example .env
make install       # pip install -e libs/zaroorat_shared and the app
make dev-up        # docker-compose: postgres+postgis, redis, minio, app
make migrate       # alembic upgrade head (one DB, all module schemas)
make run           # uvicorn app.main:app --reload   → GET /health
```

> The app **boots today** (health check + shared lib wired), but the modules are still
> scaffolds — see [docs/specs/](docs/specs/) for the per-feature build sub-plans (T-1 … T-N)
> that fill each module in, one task at a time.
