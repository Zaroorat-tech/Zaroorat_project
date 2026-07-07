# Sequence Diagrams

> Status: Reviewed — 2026-07-02

Sequence flows for the use cases in [03_Requirements/UseCases.md](../03_Requirements/UseCases.md), expressed at the service level per [LLD.md](LLD.md). Rendered/exported diagram assets belong in [diagrams/Sequence/](../diagrams/Sequence/); the Mermaid source below is the maintained source of truth.

## Book a Local Ride (UC-1)

```mermaid
sequenceDiagram
    participant R as Customer App
    participant GW as API Gateway
    participant RS as ride-service
    participant GS as geography-service
    participant PS as pricing-service
    participant LS as location-service
    participant DS as driver-service
    participant D as Driver App

    R->>GW: POST /rides/estimate (pickup, drop, type)
    GW->>RS: forward request
    RS->>GS: resolve-zone(pickup, drop) — BR-72/73
    GS-->>RS: zone_id
    RS->>PS: POST /fares/estimate (zone_id)
    PS-->>RS: fare estimate
    RS-->>R: fare estimate (must display before confirm, BR-1)
    R->>GW: POST /rides (idempotency key)
    GW->>RS: forward create → writes Ride (status=requested) + outbox
    RS->>LS: GET /internal/drivers/nearest (GEOSEARCH, BR-19)
    LS-->>RS: ranked candidates
    RS->>DS: eligibility check (verified, active, vehicle OK — BR-11/66)
    DS-->>RS: eligible subset
    RS->>D: offer (writes ride_offers, expires_at BR-16)
    D-->>RS: accept (Redis SET NX lock + conditional UPDATE — only one wins, ES-16)
    RS-->>R: driver accepted (ETA, driver info)
    Note over RS: DriverAccepted written to outbox → relay publishes (BR-56)
    Note over RS,D: on decline/timeout, next sequence_no offered (BR-20)
```

## Book a Fixed-Fare Tourist Route (UC-2)

```mermaid
sequenceDiagram
    participant R as Customer App
    participant PS as pricing-service
    participant RS as ride-service
    participant SS as safety-service

    R->>PS: GET /routes/fixed-fare?from=Srinagar&to=Gulmarg
    PS-->>R: fixed fare (BR-5, bypasses calc pipeline)
    R->>RS: POST /rides (fixed-fare route reference)
    RS-->>R: driver accepted (may take longer, lower density)
    R->>SS: POST /trips/{id}/share (enable live trip sharing)
    SS-->>R: share link created
    Note over R,RS: app tolerates connectivity drops during trip (NFR-6)
```

## Driver Onboarding & Verification (UC-3)

```mermaid
sequenceDiagram
    participant D as Driver App
    participant DS as driver-service
    participant A as Admin Console
    participant PA as partner-service

    D->>DS: POST /drivers/register
    D->>DS: POST /drivers/{id}/documents
    alt union-referred
        DS->>PA: notify union attribution
    end
    Note over DS: status = Pending, appears in Admin queue
    A->>DS: PATCH /drivers/{id}/verification (approve)
    DS-->>A: status = Active
    Note over DS: emits DriverVerified event
    D->>DS: driver can now toggle Available (BR-11 gate lifted)
```

## Union Zone Fare-Floor Configuration (UC-4)

```mermaid
sequenceDiagram
    participant A as Admin Console
    participant PA as partner-service
    participant PS as pricing-service

    A->>PA: POST /unions/{id}/agreements (fare-floor terms)
    PA-->>A: agreement recorded
    Note over PA: emits UnionAgreementSigned event
    A->>PS: PUT /zones/{id}/config (set fare floor)
    PS->>PA: verify active agreement exists for zone (BR-9)
    PA-->>PS: confirmed
    PS-->>A: fare floor applied
    Note over PS: if no agreement, request is rejected (ES-20)
```

## SOS During Degraded Connectivity (UC-5)

```mermaid
sequenceDiagram
    participant U as Rider/Driver App
    participant SS as safety-service
    participant NS as notification-service
    participant O as Ops (Admin Console)

    U->>U: SOS triggered, no connectivity
    Note over U: event queued locally (FR-32)
    U->>SS: POST /sos (on reconnect, client timestamp included)
    SS->>NS: SOSTriggered event (highest priority)
    NS->>O: alert with trip context
    O-->>NS: acknowledgment (<60s target, NFR-7)
```

## Cash Ride Commission Reconciliation (UC-6)

```mermaid
sequenceDiagram
    participant D as Driver App
    participant PY as payments-service
    participant A as Admin Console (Finance)

    D->>PY: POST /payments/confirm (method=cash)
    PY->>PY: create CashReceivable entry (BR-7, BR-8)
    Note over PY: RideCompleted event triggers commission calc
    PY->>PY: PayoutRun nets receivable against balance
    alt receivable exceeds balance
        PY->>A: flag for manual review (ES-11)
    else
        PY-->>D: payout disbursed, net of receivable
    end
```
