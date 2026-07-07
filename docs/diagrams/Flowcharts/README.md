# Flowcharts

> Source of truth: the ASCII flows in [02_Product](../../02_Product/) (CustomerJourney.md, DriverJourney.md, AdminJourney.md) and [01_Business/BusinessWorkflow.md](../../01_Business/BusinessWorkflow.md). This file re-expresses them as Mermaid flowcharts for rendering — update the source docs first on any journey change, then re-sync here.

## Customer Journey — Local Rider (Srinagar)

```mermaid
flowchart TD
    A[Open App] --> B[Login - Phone OTP]
    B --> C[Set Pickup & Drop-off]
    C --> D[Select Ride Type]
    D --> E[View Upfront Fare Estimate]
    E --> F[Confirm Booking]
    F --> G[Matched with Driver]
    G --> H[Track Driver Approaching]
    H --> I[Ride Starts]
    I --> J[Track Ride Live]
    J --> K[Ride Completes]
    K --> L[Payment - Cash or UPI]
    L --> M[Rate Driver & Trip]
```

## Customer Journey — Tourist Rider (Tourist Corridor)

```mermaid
flowchart TD
    A[Open App] --> B[Login - Phone OTP]
    B --> C[Select Tourist Route]
    C --> D[View Fixed Fare]
    D --> E[Select Ride Type]
    E --> F[Confirm Booking]
    F --> G[Matched with Driver]
    G --> H[Track Driver - tolerates 2G/3G]
    H --> I[Ride Starts - Trip Sharing Enabled]
    I --> J[Ride Progresses - possible connectivity gaps]
    J --> K[Ride Completes]
    K --> L[Payment]
    L --> M[Rate Driver & Trip]
```

## Driver Onboarding Journey

```mermaid
flowchart TD
    A[Download App / Referred by Union] --> B[Register - Phone OTP]
    B --> C[Submit Documents]
    C --> D{Union-referred?}
    D -->|Yes| E[Link to Union Profile]
    D -->|No| F[Admin Verification Review]
    E --> F
    F --> G{Approved?}
    G -->|Yes| H[Orientation / First-Ride Guidance]
    G -->|No| I[Resubmission Requested]
    I --> C
    H --> J[Driver Goes Online]
    J --> K[First Completed Ride]
```

## Taxi Union Onboarding Workflow (Business Development)

```mermaid
flowchart TD
    A[Identify Target Union] --> B[Initial Outreach & Relationship Building]
    B --> C[Present Partnership Terms]
    C --> D[Negotiate Zone-Specific Terms]
    D --> E[Pilot Phase - small driver batch]
    E --> F[Formalize Signed Agreement]
    F --> G[Ongoing Relationship Management]
```

## Dispute Resolution Workflow

```mermaid
flowchart TD
    A[Rider/Driver Raises Dispute] --> B[Admin Reviews Trip Audit Trail]
    B --> C[Determine Resolution]
    C --> D{Union-affiliated + fare/commission dispute?}
    D -->|Yes| E[Loop in Union]
    D -->|No| F[Apply Resolution]
    E --> F
    F --> G[Log & Close]
```

## Related

- [diagrams/Sequence/](../Sequence/) — service-level sequence diagrams for the same underlying use cases
- [02_Product](../../02_Product/) — full journey narrative detail
