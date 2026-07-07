# Class / Aggregate Diagrams

> Source of truth: [04_Architecture/DDD.md](../../04_Architecture/DDD.md) "Core Aggregates" table. Zaroorat's backend is FastAPI/Python (service-oriented, not a heavy OOP domain model), so this is a domain-aggregate diagram rather than a literal implementation class diagram — it shows the aggregate boundaries and invariants that matter for correctness, matching what [05_Database/Schema.md](../../05_Database/Schema.md) implements.

## Core Domain Aggregates

```mermaid
classDiagram
    class Ride {
        +UUID id
        +UUID rider_id
        +UUID driver_id
        +RideStatus status
        +UUID fare_id
        +requestFare()
        +confirm()
        +cancel()
        +updateStatus(status)
    }
    class Fare {
        +UUID id
        +UUID ride_id
        +Decimal calculated_amount
        +Decimal final_amount
        +bool floor_applied
        +immutable after confirmation
    }
    class DriverAccount {
        +UUID id
        +VerificationStatus status
        +approve()
        +reject()
        +deactivate()
    }
    class UnionAgreement {
        +UUID id
        +UUID union_id
        +Decimal commission_rate
        +bool fare_floor_authorized
        +sign()
        +terminate()
    }
    class PayoutLedgerEntry {
        +UUID id
        +UUID driver_id
        +Decimal commission_amount
        +append-only
    }
    class Zone {
        +UUID id
        +Decimal fare_floor
        +setFareFloor(requires UnionAgreement)
    }

    Ride "1" --> "0..1" Fare : quoted by
    Ride "*" --> "1" Zone : located in
    Fare "*" --> "1" Zone : priced per
    Zone "0..1" --> "1" UnionAgreement : authorized by
    DriverAccount "1" --> "0..1" UnionAgreement : attributed to
    Ride "1" --> "*" PayoutLedgerEntry : generates
```

## Invariants (Not Expressible in the Diagram Alone)

- `Ride`: exactly one active driver assignment at a time (ES-16)
- `Fare`: immutable once attached to a confirmed `Ride` (BR-3), never below `Zone.fare_floor` (BR-2)
- `DriverAccount`: cannot go "Active" without approved verification (BR-11)
- `Zone.fare_floor`: settable only if a corresponding `UnionAgreement` with `fare_floor_authorized = true` exists (BR-9)
- `PayoutLedgerEntry`: append-only, corrections are new rows with `entry_type: "adjustment"`, never edits

Full invariant list in [04_Architecture/DDD.md](../../04_Architecture/DDD.md) "Core Aggregates" table.

## Related

- [05_Database/Schema.md](../../05_Database/Schema.md) — how these aggregates map to actual tables
- [09_Backend/RepositoryPattern.md](../../09_Backend/RepositoryPattern.md) — how invariants are enforced in code
