# Sequence Diagrams

> Source of truth: [04_Architecture/SequenceDiagrams.md](../../04_Architecture/SequenceDiagrams.md), tracing [03_Requirements/UseCases.md](../../03_Requirements/UseCases.md) UC-1 through UC-6. Exported Mermaid source for rendering.

## UC-1: Book a Local Ride

```mermaid
sequenceDiagram
    participant R as Customer App
    participant GW as API Gateway
    participant RS as ride-service
    participant PS as pricing-service
    participant DS as driver-service
    participant D as Driver App

    R->>GW: POST /rides (pickup, drop, type)
    GW->>RS: forward request (idempotency key)
    RS->>PS: POST /fares/estimate
    PS-->>RS: fare estimate
    RS-->>R: fare estimate (must display before confirm, BR-1)
    R->>GW: POST /rides/{id}/confirm
    GW->>RS: forward confirm
    RS->>DS: query eligible drivers (verified, online, in-zone)
    DS-->>RS: candidate driver list
    RS->>D: dispatch ride request
    D-->>RS: accept
    RS-->>R: driver accepted (ETA, driver info)
    Note over RS: emits DriverAccepted event (BR-56)
```

## UC-2: Book a Fixed-Fare Tourist Route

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

## UC-3: Driver Onboarding & Verification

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

## UC-4: Union Zone Fare-Floor Configuration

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

## UC-5: SOS During Degraded Connectivity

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

## UC-6: Cash Ride Commission Reconciliation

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
