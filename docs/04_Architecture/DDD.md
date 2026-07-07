# Domain-Driven Design (DDD)

> Status: Reviewed — 2026-07-02

Translates [02_Product/Modules.md](../02_Product/Modules.md) into bounded contexts, aggregates, and a shared ubiquitous language. This is the direct input to [Microservices.md](Microservices.md) (service boundaries) and [05_Database/Schema.md](../05_Database/Schema.md) (persistence model).

## Ubiquitous Language

| Term | Meaning (must match [00_Project_Overview/Glossary.md](../00_Project_Overview/Glossary.md)) |
|---|---|
| Ride / Trip | A single point-to-point (or fixed-route) journey from request to completion |
| Zone | A geographic area with its own pricing and dispatch configuration |
| Union | A taxi union bounded context representing a partner organization with its own commission and fare-floor terms |
| Fare | The priced amount for a Ride, computed by the Pricing bounded context |
| Commission | The portion of a Fare retained by Zaroorat, computed relative to a Driver's or Union's agreement |
| Driver-Partner | A verified individual permitted to accept Rides |
| Rider | A registered customer who requests Rides |

## Bounded Contexts

Each bounded context maps 1:1 or close to a module in [02_Product/Modules.md](../02_Product/Modules.md); this mapping is deliberate to avoid re-deriving boundaries independently in Product vs. Architecture.

| Bounded Context | Owns | Does Not Own |
|---|---|---|
| **Identity & Access** | User identity, authentication, role/RBAC assignment | Business profile data (driver documents, union membership) |
| **Ride Lifecycle** | Ride request, matching, trip state machine, cancellation | Fare calculation, payment |
| **Pricing** | Fare calculation, zone rate configuration, fare floors, seasonal/weekend bounds | Ride state, payment execution |
| **Payments & Ledger** | Payment capture, commission calculation, cash-receivable tracking, payout | Fare calculation logic (consumes Pricing's output) |
| **Driver Verification** | Document submission, verification workflow, activation gate | Driver's live availability/location (owned by Ride Lifecycle) |
| **Union & Partner** | Union profiles, agreement terms, driver-union attribution | Zone fare-floor *values* (Pricing owns the number; Union context owns the *authorization* to set one) |
| **Trust & Safety** | SOS, live trip sharing, ratings | Trip state itself (reacts to Ride Lifecycle events) |
| **Geography & Zones** | Zone definitions, tourist-corridor route tables, geofencing | Pricing rates (Pricing context consumes zone data) |
| **Notifications** | Push, SMS fallback delivery | Business logic for *what* triggers a notification (each context publishes its own events) |
| **Admin & Reporting** | Cross-context read models for the Admin console (analytics, monitoring) | Any write authority — Admin acts through the owning context's commands, not direct writes |

## Core Aggregates

| Aggregate | Bounded Context | Key Invariants |
|---|---|---|
| **Ride** | Ride Lifecycle | Exactly one active Driver assignment at a time (ES-16); state transitions follow the 11-state lifecycle in [01_Business/BusinessRules.md](../01_Business/BusinessRules.md) BR-56 (Requested → Searching → Driver Assigned → Driver Accepted → Driver Arriving → Driver Arrived → Started → In Progress → Completed → Payment Completed → Closed), with Cancelled reachable as a terminal state — no skipped transitions (BR-57) |
| **Fare** | Pricing | Immutable once attached to a confirmed Ride (BR-3); never below the Zone's fare floor if one exists (BR-2) |
| **DriverAccount** | Driver Verification | Cannot transition to "Active" without approved verification (BR-11) |
| **UnionAgreement** | Union & Partner | A Zone cannot reference a fare floor without a corresponding signed/pilot UnionAgreement (BR-9) |
| **PayoutLedgerEntry** | Payments & Ledger | Cash-commission receivables must net against payout before disbursement (BR-8) |
| **Zone** | Geography & Zones | A Zone's fare-floor field is only settable by Union & Partner context confirming an agreement exists |

## Context Relationships

```
Ride Lifecycle ──(requests fare)──► Pricing ──(reads config)──► Geography & Zones
      │                                                                │
      │                                                                ▼
      │                                                        Union & Partner
      │                                                        (authorizes fare floor)
      ▼
Payments & Ledger ◄──(commission terms)── Union & Partner
      │
      ▼
Notifications (reacts to events from all contexts)

Driver Verification ──(gates)──► Ride Lifecycle (driver eligibility to accept)
Trust & Safety ──(reacts to)──► Ride Lifecycle (trip state changes)
Admin & Reporting ──(reads from)──► all contexts (read-only projections)
```

## Domain Events (Summary)

Full event catalog in [EventArchitecture.md](EventArchitecture.md); the events that cross bounded-context boundaries and therefore shape service boundaries in [Microservices.md](Microservices.md):

- `RideRequested`, `DriverAccepted` (formerly `RideMatched` — renamed to match the BR-56 state name), `DriverArrived`, `RideStarted`, `RideCompleted`, `RideCancelled`
- `FareCalculated`
- `DriverVerified`, `DriverDeactivated`
- `UnionAgreementSigned`
- `PaymentCaptured`, `PaymentFailed`, `CommissionCalculated`, `PayoutProcessed`
- `SOSTriggered`

## Why This Matters for Kashmir-Specific Rules

The **Union & Partner** context is a first-class bounded context, not a sub-feature of Driver Verification or Pricing — this mirrors the business reality captured in [01_Business/BusinessRules.md](../01_Business/BusinessRules.md) BR-9/BR-12: fare-floor authorization and driver attribution are commercially sensitive, negotiated concerns that deserve their own aggregate boundary and their own team ownership as the business scales, rather than being buried as fields inside other contexts.
