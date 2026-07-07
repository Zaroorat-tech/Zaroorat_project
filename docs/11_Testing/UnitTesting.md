# Unit Testing

> Status: Reviewed — 2026-07-02

Unit test conventions for the `services/` layer defined in [09_Backend/ServiceArchitecture.md](../09_Backend/ServiceArchitecture.md), using the dependency-injection override pattern from [09_Backend/DependencyInjection.md](../09_Backend/DependencyInjection.md).

## Scope

Unit tests exercise `services/` business logic with faked `repositories/` and cross-service clients — no real database, no network, no event bus. This is where the bulk of [03_Requirements/BusinessRules.md](../01_Business/BusinessRules.md)-derived logic gets its primary coverage, per [TestingStrategy.md](TestingStrategy.md) priority table.

## Example: Fare Floor Enforcement (BR-2, AC-2)

```python
async def test_fare_never_below_floor_BR2_AC2():
    fake_zone_repo = FakeZoneRateConfigRepository(fare_floor=Decimal("150.00"))
    pricing_service = PricingService(fake_zone_repo)

    fare = await pricing_service.calculate_fare(
        pickup=..., dropoff=..., ride_type="sedan", zone_id="srinagar-core"
    )
    # raw distance/time calculation would yield 120.00, below the floor
    assert fare.final_amount == Decimal("150.00")
    assert fare.floor_applied is True
```

## Example: Fare Immutability After Confirmation (BR-3, AC-3)

```python
async def test_confirmed_fare_cannot_change_BR3_AC3():
    ride_service = RideService(fake_ride_repo, fake_pricing_client, fake_event_publisher)
    ride = await ride_service.create_ride(sample_ride_input)

    with pytest.raises(FareImmutableError):
        await ride_service.recalculate_fare(ride.id)  # any attempt post-confirmation must fail
```

## Example: SOS Offline Queue Handling (FR-32, ES-13)

```python
async def test_sos_accepted_with_delayed_client_timestamp_FR32():
    safety_service = SafetyService(fake_sos_repo, fake_event_publisher)
    delayed_timestamp = datetime.utcnow() - timedelta(minutes=12)  # simulates offline delay

    event = await safety_service.record_sos(ride_id=..., client_triggered_at=delayed_timestamp)

    assert event.client_triggered_at == delayed_timestamp  # authoritative timestamp preserved
    assert event.status == "received"
```

## What Unit Tests Do NOT Cover

- Real database query correctness (indexes, constraints) — that's [IntegrationTesting.md](IntegrationTesting.md).
- Cross-service network behavior, timeouts, retries — also integration-level.
- HTTP-layer concerns (status codes, request parsing) — covered by integration tests against `api/` routes.

## Coverage Target

No hard blanket percentage target (a chased coverage number can hide missing edge-case tests behind trivially-covered lines) — instead, coverage is judged against the [TestingStrategy.md](TestingStrategy.md) traceability requirement: every BR/FR/AC/ES with unit-test-appropriate scope has an explicit corresponding test, named to make that mapping obvious in a test report.

## Test Data

Fixtures for common scenarios (a driver mid-verification, a zone with a fare floor, a union with a signed agreement) live in a shared `tests/fixtures/` module per service, avoiding each test file reinventing setup boilerplate — mirrors the seed-data approach in [10_DevOps/DockerCompose.md](../10_DevOps/DockerCompose.md) at unit-test scale.

## Related

- [09_Backend/DependencyInjection.md](../09_Backend/DependencyInjection.md) — the override mechanism these tests rely on
- [IntegrationTesting.md](IntegrationTesting.md) — the next layer up
