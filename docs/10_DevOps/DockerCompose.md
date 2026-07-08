# Docker Compose

> Status: Reviewed — 2026-07-02

Local development orchestration, mirroring the service topology in [04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md) at small scale, using the images built per [Docker.md](Docker.md).

> **MVP note (ADR-010) *(added 2026-07-09)*.** At MVP `docker compose up` brings up **one app container** (the modular monolith — [../04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md#adr-010-ship-as-a-modular-monolith-at-mvp-extractable-to-the-12-services-later)) plus infra (Postgres, Redis); the per-service compose topology here is the **extraction target**. The count and boundaries stand.

## docker-compose.yml Structure (Representative)

```yaml
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_MULTIPLE_DATABASES: identity_service,ride_service,pricing_service,payments_service,driver_service,partner_service,safety_service,notification_service,geography_service,location_service,support_service,admin_service
    ports: ["5432:5432"]
    volumes: ["pg_data:/var/lib/postgresql/data"]

  redis:
    image: redis:7
    ports: ["6379:6379"]

  event-bus:
    image: <event-bus-image>  # final choice tracked in 04_Architecture/HLD.md open questions
    ports: ["9092:9092"]

  identity-service:
    build: ./services/identity-service
    depends_on: [postgres]
    environment:
      DATABASE_URL: postgresql://postgres:5432/identity_service
    ports: ["8001:8000"]

  ride-service:
    build: ./services/ride-service
    depends_on: [postgres, redis, event-bus]
    ports: ["8002:8000"]

  pricing-service:
    build: ./services/pricing-service
    depends_on: [postgres, redis]
    ports: ["8003:8000"]

  # ... remaining services (payments, driver, partner, safety, notification, admin-gateway)
  # each following the same pattern, ports 8004-8009

volumes:
  pg_data:
```

One Postgres instance with multiple databases locally (vs. one RDS instance with multiple schemas in production, per [05_Database/Schema.md](../05_Database/Schema.md) deployment note) — close enough to production topology for development purposes without requiring 12 separate local Postgres containers.

## Local Development Workflow

1. `docker compose up` brings up all 12 services + infra dependencies (Postgres, Redis, event bus) in one command.
2. Each service runs its own Alembic migrations on startup against its local database, per [05_Database/MigrationStrategy.md](../05_Database/MigrationStrategy.md).
3. Mobile apps (Customer/Driver, [08_Frontend](../08_Frontend/)) and Admin console point at `localhost` ports for local end-to-end testing.

## Seed Data

A seed script populates representative data for local development and demos: a few zones (Srinagar core, one Phase 2/3 zone like Gulmarg for testing tourist-route flows), sample union agreements, verified test drivers — so a new engineer can exercise the full booking flow immediately after `docker compose up`, without manually configuring zones/unions first.

## What Compose Does NOT Replicate

- Multi-AZ / horizontal scaling (single instance of everything locally) — not needed for local dev correctness, only for the production concerns in [04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md).
- Real SMS/push notification delivery — [06_APIs/NotificationAPI.md](../06_APIs/NotificationAPI.md) integrations are stubbed/mocked locally with a fake provider that logs instead of sending.
- Real UPI payment gateway — [06_APIs/PaymentAPI.md](../06_APIs/PaymentAPI.md) UPI flow uses a sandbox/mock gateway locally.

## Related

- [Docker.md](Docker.md) — the images this orchestrates
- [Kubernetes.md](Kubernetes.md) — the production equivalent
