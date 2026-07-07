# Data Flow

> Status: Reviewed — 2026-07-02

How data moves through the system for the highest-volume and highest-sensitivity flows. Complements [SequenceDiagrams.md](SequenceDiagrams.md) (interaction order) by focusing on *what data* moves and *where it's persisted*.

## Ride Booking Data Flow

```
Customer App (local device state: pickup, drop, ride type)
    │  POST /rides/estimate
    ▼
API Gateway (attaches auth context, idempotency key)
    │
    ▼
ride-service ──► geography-service resolves pickup/drop → zone_id (PostGIS, BR-72/73)
    │  fare request (zone_id)
    ▼
pricing-service ──► reads ZoneRateConfig (Redis cache), FareFloor, computes Fare
    │  fare response
    ▼
ride-service ──► returns estimate (BR-1); on confirm: POST /rides
    │
    ▼
ride-service ──► writes Ride (status=requested) + DriverAccepted-chain events to outbox
    │             (state change + intent-to-publish in ONE transaction, see EventArchitecture.md)
    │  dispatch
    ▼
location-service (Redis GEO nearest, BR-19) + driver-service (eligibility) ──► candidate drivers
    │  offer → accept (ride_offers, Redis lock — one winner, ES-16)
    ▼
ride-service ──► status=driver_accepted, writes RideStateTransition (audit) — BR-56
    │  outbox relay publishes DriverAccepted
    ▼
Event Bus ──► notification-service (push to rider/driver)
           ──► safety-service (enable trip-share)
           ──► admin-gateway read model (live map update)
```

## Fare Calculation Data Flow

```
Zone config (admin-authored, stored in pricing-service DB)
    │
    ├──► base fare, distance rate, time rate (per ride type)
    ├──► FareFloor (only writable if partner-service confirms active UnionAgreement, BR-9)
    ├──► SeasonalAdjustmentRule (bounded, BR-4)
    └──► FixedFareRoute table (for tourist corridors, BR-5)
              │
              ▼
    Fare calculation pipeline (see LLD.md pricing-service)
              │
              ▼
    Fare (immutable once attached to a confirmed Ride, BR-3)
              │
              ▼
    Cached in Redis for repeat estimate requests on the same route/zone (NFR-4 latency target)
```

## Payment & Commission Data Flow

```
Ride marked Completed (ride-service)
    │  RideCompleted event
    ▼
payments-service
    │
    ├─ if UPI: Payment captured via payment gateway integration, status=Captured
    │
    └─ if Cash: Payment marked Cash-Confirmed, CashReceivable entry created (BR-7)
                     │
                     ▼
              partner-service queried for commission-split terms (union vs. independent)
                     │
                     ▼
              CommissionLedgerEntry written (append-only, BR-8)
                     │
                     ▼
              Aggregated into next PayoutRun
                     │
                     ▼
              Payout disbursed net of any outstanding CashReceivable
                     │
                     ▼
              Reconciliation report available to admin-gateway (Finance view)
```

## Driver Verification Data Flow

```
Driver App ──► document upload (license, registration, photo)
    │
    ▼
driver-service DB ──► stored as DriverDocument (RC/insurance bound to a Vehicle), status=Pending
    │
    ▼
Admin Console (verification queue reads from driver-service)
    │  approve/reject (driver + vehicle verification, BR-71)
    ▼
driver-service ──► DriverAccount.status + Vehicle.verification_status updated
    │  DriverVerified event
    ▼
partner-service ──► confirms/updates DriverUnionAttribution if union-referred (BR-12)
    │
    ▼
ride-service dispatch worker ──► now includes this driver in eligible-driver queries
```

## Data Sensitivity Notes

- **Driver documents** (license, registration, background check data) are the most sensitive data in the system — encryption at rest (NFR-10) and access restricted to driver-service + Admin verification role only (see [07_Security/RBAC.md](../07_Security/RBAC.md)).
- **Payment/commission ledger data** is append-only by design (no destructive updates) to preserve auditability for dispute resolution (BR-14) and financial reconciliation.
- **Live location data** (active trip tracking) is retained for the duration of the trip plus a dispute-resolution retention window, then archived per [05_Database/BackupStrategy.md](../05_Database/BackupStrategy.md) — not retained indefinitely at full granularity, to limit unnecessary sensitive-data accumulation.

## Cross-Reference

Persistence details (tables, columns, indexes) for each data flow above belong in [05_Database/Schema.md](../05_Database/Schema.md) and [ERDiagram.md](../05_Database/ERDiagram.md) — this document stays at the flow/service level.
