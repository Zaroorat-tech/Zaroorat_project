# Dependency Injection

> Status: Reviewed — 2026-07-02

How `services/`, `repositories/`, and cross-service clients ([ServiceArchitecture.md](ServiceArchitecture.md)) are wired together, using FastAPI's built-in `Depends()` system rather than a separate DI framework — consistent with keeping the stack as simple as the MVP scope in [02_Product/MVP.md](../02_Product/MVP.md) warrants.

## Pattern

```python
# core/dependencies.py
async def get_db_session() -> AsyncSession:
    async with SessionLocal() as session:
        yield session

def get_ride_repository(session: AsyncSession = Depends(get_db_session)) -> RideRepository:
    return RideRepository(session)

def get_pricing_client() -> PricingClient:
    return PricingClient(base_url=settings.PRICING_SERVICE_URL)

def get_event_publisher() -> EventPublisher:
    return EventPublisher(settings.EVENT_BUS_URL)

def get_ride_service(
    ride_repo: RideRepository = Depends(get_ride_repository),
    pricing_client: PricingClient = Depends(get_pricing_client),
    event_publisher: EventPublisher = Depends(get_event_publisher),
) -> RideService:
    return RideService(ride_repo, pricing_client, event_publisher)
```

Every layer depends on abstractions (repository/client classes) injected through the constructor, never instantiated directly inside a service — this is what makes services independently unit-testable ([ServiceArchitecture.md](ServiceArchitecture.md) Testing Implication): a test can call `RideService(fake_repo, fake_pricing_client, fake_publisher)` directly, bypassing FastAPI's `Depends()` machinery entirely.

## Session-Scoped vs. Singleton Dependencies

- **Session-scoped** (new instance per request): `AsyncSession`, repositories (since they hold the session) — a repository must never be reused across requests, given it wraps a specific database session with specific transaction boundaries ([DatabaseAccess.md](DatabaseAccess.md)).
- **Singleton/app-scoped** (created once, reused): cross-service HTTP clients, event publisher connections, cache clients — these hold their own connection pooling and shouldn't be recreated per request.

## Configuration Injection

Service configuration (`settings.PRICING_SERVICE_URL`, database connection strings, etc.) is loaded once at startup via Pydantic Settings, sourced from environment variables populated from [07_Security/Secrets.md](../07_Security/Secrets.md) — never hardcoded, never read directly from `os.environ` scattered through the codebase.

## Why Not a Heavier DI Framework

FastAPI's `Depends()` covers this project's needs (constructor injection, request-scoped lifecycle, easy test overrides via `app.dependency_overrides`) without adding a separate framework's learning curve — revisit only if a genuine limitation is hit in practice, not preemptively.

## Testing Override Pattern

```python
app.dependency_overrides[get_ride_repository] = lambda: FakeRideRepository()
```

This is the primary mechanism [11_Testing/IntegrationTesting.md](../11_Testing/IntegrationTesting.md) relies on for testing API routes against fake dependencies without a real database or network.

## Related

- [ServiceArchitecture.md](ServiceArchitecture.md) — what gets injected
- [DatabaseAccess.md](DatabaseAccess.md) — session lifecycle detail
