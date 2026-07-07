# Modules

> Status: Reviewed — 2026-07-02

This document maps product features (see [FeatureList.md](FeatureList.md)) to system modules — the bridge between product thinking and [04_Architecture](../04_Architecture/). Modules here are logical/domain boundaries, not necessarily separate deployable services; that decision belongs to [04_Architecture/HLD.md](../04_Architecture/HLD.md) and [Microservices.md](../04_Architecture/Microservices.md).

## Module Map

| Module | Responsibility | Primary Consumers |
|---|---|---|
| **Identity & Auth** | Phone OTP registration/login, session/token management, role assignment | Customer app, Driver app, Admin console |
| **Ride Booking** | Ride request creation, fare estimate calculation, ride type selection, cancellation | Customer app |
| **Dispatch / Matching** | Match ride requests to available drivers, manage accept/reject, timeout/re-dispatch | Driver app, Ride Booking module |
| **Trip Management** | Trip lifecycle (assigned → arrived → started → completed), status updates, live location | Customer app, Driver app, Admin console |
| **Pricing Engine** | Fare calculation per [01_Business/PricingModel.md](../01_Business/PricingModel.md): base/distance/time rates, zone fare floors, fixed tourist routes, seasonal/weekend bounds | Ride Booking, Admin console |
| **Payments & Commission** | Payment capture (cash confirmation, UPI), commission calculation per [CommissionModel.md](../01_Business/CommissionModel.md), driver payout, cash-receivable reconciliation | Customer app, Driver app, Admin console |
| **Driver Verification** | Document upload/review workflow, verification status, activation gate (BR-11) | Driver app, Admin console |
| **Union & Partner Management** | Union/partner profiles, signed agreement terms, zone fare-floor linkage (BR-9), driver-to-union attribution (BR-12) | Admin console |
| **Trust & Safety** | SOS alerting, live trip sharing, rating/reputation | Customer app, Driver app |
| **Zone & Geography** | Zone definitions, tourist-corridor route tables, geofencing for zone-based pricing | Pricing Engine, Admin console |
| **Notifications** | Push notifications, SMS fallback for low-connectivity scenarios | Customer app, Driver app |
| **Admin & Ops** | Verification queue, live ride monitoring, dispute handling, analytics dashboards, RBAC | Admin console only |
| **Audit & Logging** | Trip audit trail (BR-14), admin action logs | Admin console, Security/Compliance |

## Module Dependencies (High-Level)

```
Ride Booking ──► Pricing Engine ──► Zone & Geography
     │                                     │
     ▼                                     ▼
Dispatch/Matching ──► Trip Management ──► Payments & Commission
     │                        │                    │
     ▼                        ▼                    ▼
Driver Verification    Trust & Safety      Union & Partner Management
     │                        │                    │
     └────────────────────────┴────────────────────┘
                              ▼
                        Notifications
                        Audit & Logging
                     (cross-cutting, all modules)
```

## Design Notes

- **Pricing Engine and Zone & Geography are decoupled from Ride Booking** deliberately — fare rules and zone/union configuration change independently of the booking flow itself, and Admin needs to update them without a booking-flow deploy.
- **Union & Partner Management is its own module, not folded into Driver Verification** — it owns commercial agreement terms (see [01_Business/CommissionModel.md](../01_Business/CommissionModel.md)), which is a distinct concern from document/identity verification.
- **Notifications must support SMS fallback**, not just push, given the connectivity constraints called out in [Vision.md](../00_Project_Overview/Vision.md) — this shapes it as its own module rather than an assumed side effect of Trip Management.

## Next Step

These modules are the direct input to [04_Architecture/DDD.md](../04_Architecture/DDD.md) (bounded contexts) and [04_Architecture/HLD.md](../04_Architecture/HLD.md) (service/deployment boundaries) — do not re-derive module boundaries from scratch in Architecture without reconciling against this list.
