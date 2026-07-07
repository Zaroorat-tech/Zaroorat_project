# Service Architecture

> Status: Reviewed — 2026-07-02

The internal layering pattern (API → Service → Repository) applied within every FastAPI service, expanding [FolderStructure.md](FolderStructure.md) and matching [04_Architecture/ComponentDiagram.md](../04_Architecture/ComponentDiagram.md).

## Layering Rule

Requests flow strictly downward: `api/` calls `services/`, `services/` calls `repositories/`. A layer never calls back up (e.g., a repository never calls a service), and `api/` never calls `repositories/` directly, skipping business logic — this keeps business rules (BR-1 through BR-15) enforced in exactly one place per concern, not duplicated or bypassable.

## Example: Ride Booking (ride-service)

```python
# api/v1/rides.py — thin, delegates immediately
@router.post("/rides")
async def create_ride(payload: RideCreateSchema, ride_service: RideService = Depends(get_ride_service)):
    ride = await ride_service.create_ride(payload)
    return RideResponseSchema.from_domain(ride)

# services/ride_service.py — business logic lives here
class RideService:
    def __init__(self, ride_repo: RideRepository, pricing_client: PricingClient, event_publisher: EventPublisher):
        ...
    async def create_ride(self, payload: RideCreateInput) -> Ride:
        fare = await self.pricing_client.estimate_fare(payload)  # FR-6, must happen before confirm
        ride = await self.ride_repo.create(payload, fare)
        await self.event_publisher.publish(RideRequested(ride_id=ride.id))
        return ride

# repositories/ride_repository.py — data access only
class RideRepository:
    async def create(self, payload: RideCreateInput, fare: Fare) -> Ride:
        ...  # SQLAlchemy insert, no business logic
```

## Cross-Service Calls

Services call each other only through defined internal API clients (e.g., `PricingClient`, `DriverEligibilityClient` in [04_Architecture/LLD.md](../04_Architecture/LLD.md)) — never by importing another service's code or querying its database. Each client is a thin wrapper implementing timeout/retry policy appropriate to the connectivity-resilience goals in [04_Architecture/HLD.md](../04_Architecture/HLD.md).

## Event Publishing Placement

Events (see [04_Architecture/EventArchitecture.md](../04_Architecture/EventArchitecture.md)) are published from the **service layer**, after the relevant database write succeeds — never from the API layer (which shouldn't know about events) and never from the repository layer (which shouldn't know about cross-context side effects). If the event publish fails after a successful DB write, it's queued for retry (transactional outbox pattern) rather than silently dropped — a lost `RideCompleted` event would break commission calculation (BR-7), which is unacceptable.

## Idempotency Enforcement Placement

Idempotency-key checking (NFR-6, FR-39) happens in the **service layer**, before any repository write — the service checks for an existing record with the same idempotency key and returns the original result rather than creating a duplicate, keeping this cross-cutting correctness concern out of both the API layer (too early, no access to business context) and the repository layer (too late, might already have written data).

## Testing Implication

This layering makes `services/` independently unit-testable with mocked repositories/clients (see [11_Testing/UnitTesting.md](../11_Testing/UnitTesting.md)), which is the primary practical payoff of the strict layering — business logic correctness (especially BR-1 through BR-15) can be verified without a database or network in the loop.

## Related

- [FolderStructure.md](FolderStructure.md) — where each layer lives
- [RepositoryPattern.md](RepositoryPattern.md) — repository layer detail
- [DependencyInjection.md](DependencyInjection.md) — how services/repositories/clients are wired together
