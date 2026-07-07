# C4 Model

> Status: Reviewed — 2026-07-02

Standard C4 levels (Context → Container → Component → Code) for Zaroorat. Levels 1-3 are captured here in Mermaid; Level 4 (Code) is intentionally not diagrammed — it's better represented by the code itself plus [09_Backend/CodingGuidelines.md](../09_Backend/CodingGuidelines.md). Rendered exports belong in [diagrams/C4/](../diagrams/C4/).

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

Matches the stakeholder list in [01_Business/BRD.md](../01_Business/BRD.md) Section 8.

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

This is the same system rendered one level up from [HLD.md](HLD.md)'s system context diagram — kept consistent deliberately so the two documents don't drift.

## Level 3: Component Diagram

See [ComponentDiagram.md](ComponentDiagram.md) for the full per-service component breakdown (ride-service, pricing-service, payments-service, and the standard FastAPI internal layout applied to the rest).

## Level 4: Code

Not diagrammed at the documentation level — represented by the actual codebase structure defined in [09_Backend/FolderStructure.md](../09_Backend/FolderStructure.md) and [08_Frontend/FolderStructure.md](../08_Frontend/FolderStructure.md).

## Maintenance Note

Update this document whenever a service is added/removed from [Microservices.md](Microservices.md) or a new external integration (payment gateway, SMS/push provider) is introduced — Level 1 and Level 2 are the fastest way for a new engineer or stakeholder to understand system shape, so drift here has an outsized cost.
