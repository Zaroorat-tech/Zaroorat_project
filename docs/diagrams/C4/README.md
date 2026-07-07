# C4 Diagrams — Level 1 & 2

> Source of truth: [04_Architecture/C4Model.md](../../04_Architecture/C4Model.md). This file is an export of the Mermaid source for direct viewing/rendering. If the two ever disagree, C4Model.md wins — update it first, then re-export here.

To render to PNG/SVG: paste into [mermaid.live](https://mermaid.live) or run `mmdc -i README.md -o level1.png` (Mermaid CLI) per diagram block.

## Level 1: System Context

```mermaid
graph TD
    Rider((Rider - Local/Tourist))
    Driver((Driver-Partner))
    Ops((Zaroorat Ops/Admin))
    Union((Taxi Union))
    Hotel((Hotel/Travel Partner - Phase 2+))

    Rider -->|books rides via| Zaroorat[Zaroorat Platform]
    Driver -->|accepts rides via| Zaroorat
    Ops -->|manages via| Zaroorat
    Union -.->|partnership data flows to| Zaroorat
    Hotel -.->|Phase 4: originates bookings via| Zaroorat
    Zaroorat -->|payment processing| UPIGateway[UPI Payment Gateway]
    Zaroorat -->|SMS delivery| SMSProvider[SMS Provider]
    Zaroorat -->|push notifications| PushProvider[Push Notification Service]
```

## Level 2: Container Diagram

```mermaid
graph TD
    subgraph "Zaroorat Platform"
        CustApp[Customer App - React Native]
        DriverApp[Driver App - React Native]
        AdminUI[Admin Console - React Admin]
        GW[API Gateway]
        Services[12 FastAPI Microservices - see Microservices.md]
        DB[(PostgreSQL - per-service schemas)]
        Cache[(Redis)]
        Bus[(Event Bus)]
    end

    CustApp --> GW
    DriverApp --> GW
    AdminUI --> GW
    GW --> Services
    Services --> DB
    Services --> Cache
    Services --> Bus
```

## Level 3 & 4

Level 3 (Component) diagrams live in [diagrams/LLD/](../LLD/) (exported from [04_Architecture/ComponentDiagram.md](../../04_Architecture/ComponentDiagram.md)). Level 4 (Code) is intentionally not diagrammed — see [04_Architecture/C4Model.md](../../04_Architecture/C4Model.md) "Level 4: Code".
