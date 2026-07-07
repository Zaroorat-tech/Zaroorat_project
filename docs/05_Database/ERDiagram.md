# Entity-Relationship Diagram

> Status: Reviewed — 2026-07-02 · **Revised 2026-07-03** (adds the new services/entities from the Architecture Review Board remediation — see [Schema.md](Schema.md))

Visual complement to [Schema.md](Schema.md). One diagram per service, plus a note on how cross-service "relationships" are actually represented (they aren't true FK relationships — see [NamingConvention.md](NamingConvention.md)). Rendered exports belong in [diagrams/ERD/](../diagrams/ERD/); Mermaid source below is authoritative.

> **New entities added 2026-07-03** (diagrams below updated for the highest-impact ones; full column detail in [Schema.md](Schema.md)): `geography_service.zones`/`geofenced_routes`, `location_service.driver_last_locations`, `ride_service.ride_offers`/`ride_cancellations`, `driver_service.vehicles`/`driver_rating_summary`, `payments_service.refunds`/`payment_events`, `support_service.support_tickets`/`disputes`, `notification_service.device_tokens`, and per-publisher `outbox` tables.

## identity_service

```mermaid
erDiagram
    USERS ||--o{ SESSIONS : "authenticates via"
    USERS ||--o{ EMERGENCY_CONTACTS : "listed for SOS"
    USERS ||--o{ ACCOUNT_STATUS_CHANGES : "audited by"
    USERS ||--o{ DATA_SUBJECT_REQUESTS : "raises (DPDP)"
    USERS {
        uuid id PK
        string phone_number_ciphertext
        string phone_number_hmac UK
        string name
        string role
        string status
        int failed_login_count
        timestamp locked_until
    }
    SESSIONS {
        uuid id PK
        uuid user_id FK
        uuid token_family_id
        string refresh_token_hash
        string device_fingerprint
        timestamp expires_at
        timestamp revoked_at
    }
    OTP_REQUESTS {
        uuid id PK
        string phone_number_hmac
        string otp_code_hash
        string purpose
        int attempt_count
        timestamp expires_at
        timestamp verified_at
    }
    EMERGENCY_CONTACTS {
        uuid id PK
        uuid user_id FK
        string name
        string phone_number_ciphertext
        string relationship
    }
    ACCOUNT_STATUS_CHANGES {
        uuid id PK
        uuid user_id FK
        string from_status
        string to_status
        string reason_code
        uuid actor_admin_id
    }
    DATA_SUBJECT_REQUESTS {
        uuid id PK
        uuid user_id FK
        string request_type
        string status
        boolean legal_hold
        timestamp requested_at
    }
```

> `OTP_REQUESTS` references `USERS` by `phone_number_hmac` (blind index), not a true FK — a request precedes any authenticated session (BR-77/BR-80).

## geography_service *(new)*

```mermaid
erDiagram
    ZONES ||--o{ GEOFENCED_ROUTES : contains
    ZONES {
        uuid id PK
        string name
        string zone_type
        geography boundary
        int version
        boolean active
    }
    GEOFENCED_ROUTES {
        uuid id PK
        uuid zone_id FK
        geography origin_geofence
        geography destination_geofence
        boolean active
    }
```

## location_service *(new)*

```mermaid
erDiagram
    DRIVER_LAST_LOCATIONS {
        uuid driver_id PK
        geography location
        uuid zone_id
        boolean is_available
        timestamp updated_at
    }
```

## ride_service

```mermaid
erDiagram
    RIDES ||--o{ RIDE_STATE_TRANSITIONS : has
    RIDES ||--o{ RIDE_OFFERS : dispatches
    RIDES ||--o| RIDE_CANCELLATIONS : "may have"
    RIDES {
        uuid id PK
        uuid rider_id
        uuid driver_id
        uuid vehicle_id
        string ride_type
        uuid zone_id
        uuid fare_id
        geography pickup_location
        geography dropoff_location
        string status
        boolean trip_start_otp_verified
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
    RIDE_OFFERS {
        uuid id PK
        uuid ride_id FK
        uuid driver_id
        int sequence_no
        string status
        timestamp offered_at
        timestamp expires_at
    }
    RIDE_CANCELLATIONS {
        uuid id PK
        uuid ride_id FK
        string initiated_by
        string reason_code
        boolean within_grace_window
        numeric fee_amount
        boolean no_show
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
    PAYMENTS ||--o{ PAYMENT_EVENTS : "reconciled by"
    PAYMENTS ||--o{ REFUNDS : "may refund"
    COMMISSION_LEDGER_ENTRIES }o--o| CASH_RECEIVABLES : "creates (if cash)"
    CASH_RECEIVABLES }o--|| PAYOUT_RUNS : "settled by"
    PAYMENTS {
        uuid id PK
        uuid ride_id UK
        string method "NULL until capture"
        numeric amount
        string status
    }
    PAYMENT_EVENTS {
        uuid id PK
        uuid payment_id FK
        string gateway_event_id
        boolean signature_verified
        timestamp received_at
    }
    REFUNDS {
        uuid id PK
        uuid ride_id
        uuid payment_id FK
        uuid dispute_id
        numeric amount
        string destination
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
    DRIVER_ACCOUNTS ||--o{ VEHICLES : owns
    DRIVER_ACCOUNTS ||--o{ DRIVER_DOCUMENTS : submits
    DRIVER_ACCOUNTS ||--o| DRIVER_RATING_SUMMARY : "rated by"
    VEHICLES ||--o{ DRIVER_DOCUMENTS : "RC/insurance for"
    DRIVER_ACCOUNTS {
        uuid id PK
        string phone_number_hmac
        string license_number
        date license_expiry
        string status
    }
    VEHICLES {
        uuid id PK
        uuid driver_id FK
        string ride_type
        string registration_number
        date registration_expiry
        date insurance_expiry
        string verification_status
        uuid active_session_id
        boolean active
    }
    DRIVER_DOCUMENTS {
        uuid id PK
        uuid driver_id FK
        uuid vehicle_id FK
        string document_type
        string review_status
        date expiry_date
    }
    DRIVER_RATING_SUMMARY {
        uuid driver_id PK
        numeric avg_score
        int ratings_count
        boolean below_threshold_flagged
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
    FRAUD_FLAGS {
        uuid id PK
        string subject_type
        uuid subject_ref
        string flag_type
        string severity
        string status
        jsonb detail
        uuid reviewed_by_admin_id
    }
```

> `FRAUD_FLAGS` (BR-43–BR-47) is **V1 flag capture only**; scoring is P2. Per [04_Architecture/Microservices.md](../04_Architecture/Microservices.md) it folds into safety-service for V1 rather than warranting its own service. See [Schema.md](Schema.md) fraud section.

## support_service *(new)*

```mermaid
erDiagram
    SUPPORT_TICKETS ||--o{ TICKET_EVENTS : logs
    SUPPORT_TICKETS {
        uuid id PK
        uuid raised_by_user_id
        uuid ride_id
        string priority
        string status
        uuid owner_admin_id
        timestamp sla_due_at
    }
    TICKET_EVENTS {
        uuid id PK
        uuid ticket_id FK
        string event_type
        uuid actor_id
        timestamp created_at
    }
    DISPUTES {
        uuid id PK
        uuid ride_id
        string raised_by
        string status
        uuid adjustment_ledger_entry_id
        uuid refund_id
    }
```

## Cross-Service Logical Relationships (Not True FKs)
a
```mermaid
erDiagram
    RIDES ||--o| FARES : "quoted by (pricing_service)"
    RIDES ||--o| PAYMENTS : "paid via (payments_service)"
    RIDES ||--o| SOS_EVENTS : "may trigger (safety_service)"
    RIDES }o--|| ZONES : "located in (geography_service)"
    RIDES }o--o| VEHICLES : "fulfilled by (driver_service)"
    DRIVER_ACCOUNTS ||--o| DRIVER_LAST_LOCATIONS : "positioned by (location_service)"
    DRIVER_ACCOUNTS ||--o| DRIVER_UNION_ATTRIBUTIONS : "attributed via (partner_service)"
    COMMISSION_LEDGER_ENTRIES }o--o| UNION_AGREEMENTS : "rate sourced from (partner_service)"
    DISPUTES }o--o| REFUNDS : "resolves to (payments_service)"
    DISPUTES }o--o| COMMISSION_LEDGER_ENTRIES : "adjusts (payments_service)"
```

These logical relationships span service schemas and are enforced at the application/event layer, not by database foreign keys — consistent with [Schema.md](Schema.md) and the data-ownership rule in [04_Architecture/Microservices.md](../04_Architecture/Microservices.md).
