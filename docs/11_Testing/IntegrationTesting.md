# Integration Testing

> Status: Reviewed — 2026-07-02

Tests that exercise a service against a real (test) PostgreSQL database and, for cross-service flows, real HTTP calls between services running in the CI environment — one level up from the fully-mocked [UnitTesting.md](UnitTesting.md) layer.

## Scope

| Test Type | What's Real | What's Faked |
|---|---|---|
| Repository integration tests | Real Postgres (test database, per [09_Backend/DatabaseAccess.md](../09_Backend/DatabaseAccess.md)) | Nothing — verifies actual SQL/ORM behavior, indexes ([05_Database/IndexStrategy.md](../05_Database/IndexStrategy.md)), constraints |
| API route integration tests | Real database, real service/repository layers | Cross-service HTTP clients (e.g., `PricingClient` in ride-service tests) — faked to keep tests fast and independent |
| Cross-service flow tests | Two or more real services running together (e.g., via [10_DevOps/DockerCompose.md](../10_DevOps/DockerCompose.md) in CI) | External integrations (UPI gateway, SMS/push providers) — sandboxed/mocked per [10_DevOps/DockerCompose.md](../10_DevOps/DockerCompose.md) "What Compose Does NOT Replicate" |

## Example: UC-1 Full Booking Flow (Cross-Service)

Verifies [03_Requirements/UseCases.md](../03_Requirements/UseCases.md) UC-1 end-to-end across ride-service, pricing-service, and driver-service running together:

```python
async def test_UC1_book_local_ride_end_to_end():
    # real ride-service, pricing-service, driver-service instances (test topology)
    estimate = await client.post("/rides/estimate", json=sample_booking_payload)
    assert "fare_estimate" in estimate.json()  # BR-1

    ride = await client.post("/rides", json=sample_booking_payload, headers=idempotency_header)
    assert ride.status_code == 201

    # simulate driver accept
    accept = await driver_client.post(f"/rides/{ride.json()['ride_id']}/accept")
    assert accept.status_code == 200
```

## Example: Idempotency Under Retry (FR-39, NFR-6)

```python
async def test_duplicate_ride_creation_returns_original_FR39():
    key = str(uuid4())
    first = await client.post("/rides", json=payload, headers={"Idempotency-Key": key})
    second = await client.post("/rides", json=payload, headers={"Idempotency-Key": key})

    assert first.json()["ride_id"] == second.json()["ride_id"]  # no duplicate created
```

## Example: Union Agreement Gate (BR-9, AC-12, ES-20)

```python
async def test_fare_floor_blocked_without_agreement_BR9_AC12():
    response = await admin_client.put(
        f"/admin/zones/{unconfigured_zone_id}/fare-floor",
        json={"ride_type": "sedan", "fare_floor": 150.00},
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "ZRT-5001"
```

## Test Database Management

Each test run gets a fresh database state (migrations run against a disposable test database per [05_Database/MigrationStrategy.md](../05_Database/MigrationStrategy.md), then torn down) — no shared mutable test database across parallel CI runs, which would produce flaky, order-dependent test results.

## Where This Runs

Per [10_DevOps/CI-CD.md](../10_DevOps/CI-CD.md) pipeline stage 3, on every PR — integration tests must be fast enough to run on every PR (target: full suite under a few minutes), which is part of why cross-service HTTP calls are faked at the single-service API-route-test level and reserved for true cross-service flow tests.

## Related

- [UnitTesting.md](UnitTesting.md) — the layer below
- [10_DevOps/CI-CD.md](../10_DevOps/CI-CD.md) — where these run
- [03_Requirements/UseCases.md](../03_Requirements/UseCases.md) — the source of cross-service flow test scenarios
