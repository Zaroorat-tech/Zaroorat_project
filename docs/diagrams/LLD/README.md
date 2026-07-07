# LLD Diagrams — Component Level

> Source of truth: [04_Architecture/ComponentDiagram.md](../../04_Architecture/ComponentDiagram.md). Exported Mermaid source for rendering; update the source doc first on any change.

## Standard FastAPI Service Internal Layout

Applies to all 12 services per [09_Backend/FolderStructure.md](../../09_Backend/FolderStructure.md).

```mermaid
graph TD
    A[API Layer - FastAPI routers] --> B[Service Layer - business logic]
    B --> C[Repository Layer - data access]
    C --> D[(PostgreSQL - service-owned schema)]
    B --> E[Event Publisher]
    E --> F[(Event Bus)]
    F --> G[Event Consumer]
    G --> B
    B --> H[Cache Client]
    H --> I[(Redis)]
```

## ride-service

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

## pricing-service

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

## payments-service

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

## Admin Console (React Admin)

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

## Related

- [diagrams/HLD/](../HLD/) — one level up, system-wide topology
- [09_Backend/FolderStructure.md](../../09_Backend/FolderStructure.md) — the folder structure these diagrams map to 1:1
