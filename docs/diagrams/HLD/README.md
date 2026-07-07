# HLD Diagrams — System Topology

> Source of truth: [04_Architecture/HLD.md](../../04_Architecture/HLD.md). This is a Mermaid re-expression of that document's ASCII "System Context" diagram, exported here for rendering — kept in sync manually whenever HLD.md's topology changes.

## System Topology

```mermaid
graph TD
    CustApp[Customer App - React Native]
    DriverApp[Driver App - React Native]
    AdminConsole[Admin Console - React Admin]
    GW[API Gateway]

    IdentitySvc[identity-service]
    RideSvc[ride-service]
    PricingSvc[pricing-service]
    DriverSvc[driver-service]
    PaymentsSvc[payments-service]
    SafetySvc[safety-service]
    PartnerSvc[partner-service]
    NotificationSvc[notification-service]
    AdminGW[admin-gateway]

    DB[(PostgreSQL - per-service schemas)]
    Redis[(Redis)]
    Bus[(Event Bus)]

    CustApp --> GW
    DriverApp --> GW
    AdminConsole --> GW
    GW --> IdentitySvc & RideSvc & PricingSvc & DriverSvc & PaymentsSvc & SafetySvc & PartnerSvc & NotificationSvc & AdminGW

    IdentitySvc & RideSvc & PricingSvc & DriverSvc & PaymentsSvc & SafetySvc & PartnerSvc & AdminGW --> DB
    RideSvc & PricingSvc --> Redis
    RideSvc & PaymentsSvc & DriverSvc & PartnerSvc & SafetySvc --> Bus
    Bus --> NotificationSvc
```

## Related Diagram Sets

- [diagrams/C4/](../C4/) — the same system at C4 Level 1/2 abstraction
- [diagrams/Deployment/](../Deployment/) — how this topology maps onto actual AWS infrastructure
- [diagrams/LLD/](../LLD/) — one level deeper, per-service internals
