# ERD Diagrams

> Source of truth: [05_Database/ERDiagram.md](../../05_Database/ERDiagram.md). Exported Mermaid source; update the source doc first on any schema change, then re-export.

## ride_service

```mermaid
erDiagram
    RIDES ||--o{ RIDE_STATE_TRANSITIONS : has
    RIDES {
        uuid id PK
        uuid rider_id
        uuid driver_id
        string ride_type
        uuid zone_id
        uuid fare_id
        string status
        timestamp requested_at
        timestamp completed_at
    }
    RIDE_STATE_TRANSITIONS {
        uuid id PK
        uuid ride_id FK
        string from_status
        string to_status
        uuid actor_id
        timestamp created_at
    }
```

## pricing_service

```mermaid
erDiagram
    ZONE_RATE_CONFIGS ||--o{ FARES : "informs (via ride_id lookup)"
    FIXED_FARE_ROUTES ||--o{ FARES : "informs (tourist routes)"
    ZONE_RATE_CONFIGS {
        uuid id PK
        uuid zone_id
        string ride_type
        numeric base_fare
        numeric distance_rate
        numeric fare_floor
    }
    FIXED_FARE_ROUTES {
        uuid id PK
        uuid zone_id
        string origin_label
        string destination_label
        numeric fixed_fare_amount
    }
    FARES {
        uuid id PK
        uuid ride_id
        numeric calculated_amount
        numeric final_amount
    }
```

## payments_service

```mermaid
erDiagram
    PAYMENTS ||--o| COMMISSION_LEDGER_ENTRIES : generates
    COMMISSION_LEDGER_ENTRIES }o--o| CASH_RECEIVABLES : "creates (if cash)"
    CASH_RECEIVABLES }o--|| PAYOUT_RUNS : "settled by"
    PAYMENTS {
        uuid id PK
        uuid ride_id
        string method
        numeric amount
        string status
    }
    COMMISSION_LEDGER_ENTRIES {
        uuid id PK
        uuid ride_id
        uuid driver_id
        uuid union_id
        numeric commission_amount
    }
    CASH_RECEIVABLES {
        uuid id PK
        uuid driver_id
        uuid ride_id
        numeric amount_owed
        string status
    }
    PAYOUT_RUNS {
        uuid id PK
        uuid driver_id
        numeric net_payout
        string status
    }
```

## driver_service

```mermaid
erDiagram
    DRIVER_ACCOUNTS ||--o{ DRIVER_DOCUMENTS : submits
    DRIVER_ACCOUNTS {
        uuid id PK
        string phone_number
        string license_number
        string ride_type
        string status
    }
    DRIVER_DOCUMENTS {
        uuid id PK
        uuid driver_id FK
        string document_type
        string review_status
    }
```

## partner_service

```mermaid
erDiagram
    UNION_PROFILES ||--o{ UNION_AGREEMENTS : has
    UNION_PROFILES ||--o{ DRIVER_UNION_ATTRIBUTIONS : has
    UNION_PROFILES {
        uuid id PK
        string name
        uuid territory_zone_id
    }
    UNION_AGREEMENTS {
        uuid id PK
        uuid union_id FK
        string status
        numeric commission_rate
        boolean fare_floor_authorized
    }
    DRIVER_UNION_ATTRIBUTIONS {
        uuid id PK
        uuid driver_id
        uuid union_id FK
    }
```

## safety_service

```mermaid
erDiagram
    SOS_EVENTS {
        uuid id PK
        uuid ride_id
        string triggered_by
        timestamp client_triggered_at
        timestamp acknowledged_at
    }
    TRIP_SHARE_SESSIONS {
        uuid id PK
        uuid ride_id
        string share_token
        timestamp expires_at
    }
    RATINGS {
        uuid id PK
        uuid ride_id
        string rated_by
        int score
    }
```

## Cross-Service Logical Relationships (Not True FKs)

```mermaid
erDiagram
    RIDES ||--o| FARES : "quoted by (pricing_service)"
    RIDES ||--o| PAYMENTS : "paid via (payments_service)"
    RIDES ||--o| SOS_EVENTS : "may trigger (safety_service)"
    DRIVER_ACCOUNTS ||--o| DRIVER_UNION_ATTRIBUTIONS : "attributed via (partner_service)"
    COMMISSION_LEDGER_ENTRIES }o--o| UNION_AGREEMENTS : "rate sourced from (partner_service)"
```

Enforced at the application/event layer, not database foreign keys — see [05_Database/NamingConvention.md](../../05_Database/NamingConvention.md).
