# Database Access

> Status: Reviewed — 2026-07-02

Connection management, ORM usage, and query safety conventions underlying [RepositoryPattern.md](RepositoryPattern.md), applied across all services against the schemas defined in [05_Database/Schema.md](../05_Database/Schema.md).

## ORM: SQLAlchemy (Async)

All database access uses SQLAlchemy's async engine/session — matches FastAPI's async-first design ([04_Architecture/HLD.md](../04_Architecture/HLD.md) tech stack rationale) and avoids blocking the event loop during I/O-bound query execution, which matters directly for the latency targets in [03_Requirements/NonFunctionalRequirements.md](../03_Requirements/NonFunctionalRequirements.md) (NFR-1, NFR-4).

## No Raw SQL String Concatenation

All queries go through the SQLAlchemy query builder or parameterized `text()` constructs — never f-string/concatenated SQL — this is the primary injection-prevention control referenced in [07_Security/OWASP.md](../07_Security/OWASP.md) A03.

## Connection Pooling

Each service maintains its own connection pool to its schema, sized per expected concurrency (higher for ride-service and pricing-service given their latency-sensitive hot paths, per [04_Architecture/Microservices.md](../04_Architecture/Microservices.md) scaling notes). Pool exhaustion is treated as a production incident trigger (see [12_Deployment/Monitoring.md](../12_Deployment/Monitoring.md)), not a silently-degraded state.

## Session Scope

One database session per request, injected via the DI container (see [DependencyInjection.md](DependencyInjection.md)), committed on successful request completion and rolled back on any unhandled exception — no long-lived or shared sessions across requests, which would risk leaking state between unrelated requests.

## Money Fields

Per [05_Database/NamingConvention.md](../05_Database/NamingConvention.md) and [DataDictionary.md](../05_Database/DataDictionary.md): all money values are handled as `Decimal` in Python (mapping to Postgres `numeric`), never `float`, from the database layer all the way through service logic to API response serialization — a single float leak anywhere in this path reintroduces the rounding-error risk the schema design explicitly avoided.

## Append-Only Table Enforcement

For tables like `commission_ledger_entries` and `fares` ([05_Database/AuditTables.md](../05_Database/AuditTables.md)), the database-level protection (no `UPDATE` grants / trigger, per [05_Database/Schema.md](../05_Database/Schema.md)) is the authoritative enforcement — application code discipline (no `update()` method, [RepositoryPattern.md](RepositoryPattern.md)) is defense in depth, not the only control, since application bugs shouldn't be able to violate an audit-integrity guarantee.

## Query Performance Discipline

Every new query added to a repository should be checked against [05_Database/IndexStrategy.md](../05_Database/IndexStrategy.md) — if a new access pattern isn't covered by an existing index, that's either a sign the query should be reconsidered or that IndexStrategy.md needs a corresponding update; the two documents should never drift apart silently.

## Related

- [RepositoryPattern.md](RepositoryPattern.md) — the layer built on top of this
- [05_Database/MigrationStrategy.md](../05_Database/MigrationStrategy.md) — how schema changes reach this layer
- [Caching.md](Caching.md) — read-path optimization that sits alongside direct database access
