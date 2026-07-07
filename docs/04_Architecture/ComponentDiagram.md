# Component Diagram

> Status: Reviewed — 2026-07-02

Component-level view within each service, one layer more detailed than [HLD.md](HLD.md)'s system context but less detailed than full [LLD.md](LLD.md) design. Rendered/exported diagram assets belong in [diagrams/](../diagrams/); Mermaid source below is authoritative.

## Standard FastAPI Service Internal Components

Every service in [Microservices.md](Microservices.md) follows the same internal component layout, per [09_Backend/FolderStructure.md](../09_Backend/FolderStructure.md) and [ServiceArchitecture.md](../09_Backend/ServiceArchitecture.md):

```mermaid
graph TD
    M[Middleware - request_id, auth, logging, metrics] --> A[API Layer - FastAPI routers]
    A --> B[Service Layer - business logic]
    B --> C[Repository Layer - data access]
    C --> D[(PostgreSQL - service-owned schema)]
    B --> J[Clients - other services / external providers]
    J --> K[Other service APIs]
    B --> E[Event Publisher + Outbox]
    E --> F[(Event Bus)]
    F --> G[Event Consumer]
    G --> B
    B --> H[Cache Client]
    H --> I[(Redis)]
```

This standard layout (API → Service → Repository, plus the outbound Clients layer, Event Publisher/Consumer, and a cross-cutting Middleware pipeline) is intentional so any engineer can move between services without relearning structure — see [09_Backend/CodingGuidelines.md](../09_Backend/CodingGuidelines.md) and [09_Backend/FolderStructure.md](../09_Backend/FolderStructure.md). *(Clients + Middleware components made explicit 2026-07-04)*

## ride-service Components

```mermaid
graph TD
    API[Ride API Router] --> RS[Ride Service Logic]
    RS --> DW[Dispatch Worker]
    DW --> DC[Driver Eligibility Client - calls driver-service]
    RS --> PC[Pricing Client - calls pricing-service]
    RS --> REPO[Ride Repository]
    REPO --> DB[(ride-service DB)]
    RS --> EP[Event Publisher]
    EP --> BUS[(Event Bus)]
```

## pricing-service Components

```mermaid
graph TD
    API[Pricing API Router] --> CALC[Fare Calculation Pipeline]
    CALC --> ZONE[Zone Config Reader]
    ZONE --> CACHE[(Redis Cache)]
    ZONE --> REPO[Zone/Fare Repository]
    REPO --> DB[(pricing-service DB)]
    CALC --> FLOOR[Fare Floor Enforcer]
    FLOOR --> PARTNER[Partner Service Client - checks UnionAgreement]
    CALC --> FIXED[Fixed-Fare Route Lookup]
```

## payments-service Components

```mermaid
graph TD
    API[Payments API Router] --> CAP[Payment Capture Handler]
    CAP --> UPI[UPI Gateway Adapter]
    CAP --> CASH[Cash Confirmation Handler]
    CASH --> LEDGER[Commission Ledger]
    LEDGER --> RECV[Cash Receivable Tracker]
    LEDGER --> REPO[Ledger Repository - append-only]
    REPO --> DB[(payments-service DB)]
    PAYOUT[Payout Run Processor] --> RECV
    PAYOUT --> PARTNER[Partner Service Client - commission terms]
```

## Admin Console (React Admin) Components

```mermaid
graph TD
    UI[React Admin UI] --> GW[admin-gateway]
    GW --> RIDE[Ride read model]
    GW --> DRIVER[Driver read model]
    GW --> PRICING[Pricing config read/write]
    GW --> PARTNER[Union/Partner read/write]
    GW --> PAYMENTS[Payments/Payout read model]
    GW --> RBAC[RBAC enforcement layer]
```

## Notes

- The **Dispatch Worker** inside ride-service is called out as a distinct component (not just "service logic") because it has different scaling/latency characteristics (NFR-3) than the rest of ride-service's CRUD-style operations.
- **admin-gateway has no repository/DB component of its own** — deliberately, per the data-ownership rule in [Microservices.md](Microservices.md): it is a pure aggregation/routing layer.
