# Glossary

> Status: Reviewed — 2026-07-02

Shared vocabulary for Zaroorat's documentation. Add to this file whenever a new term needs a consistent definition across docs — don't let the same concept get different names in different folders.

## Business & Market Terms

| Term | Definition |
|---|---|
| **Taxi Union** | A regional association that controls local taxi permits, routes, and fare floors within its territory (e.g., a Srinagar city union, or a Gulmarg-area union). Zaroorat partners with unions rather than bypassing them — see [Vision.md](Vision.md). |
| **Union-Controlled Zone** | A geographic area where a specific taxi union sets fare floors or route rules that Zaroorat's pricing must respect. |
| **Driver-Partner** | An individual driver using the Zaroorat app, whether independent or affiliated with a taxi union. |
| **Revenue-Share Agreement** | A formal or pilot agreement between Zaroorat and a taxi union defining how booking revenue is split between the platform and the union/drivers. |
| **Tourist Corridor** | One of Zaroorat's designated high-tourist-traffic expansion routes/areas: Gulmarg, Pahalgam, Sonamarg (see [ProjectScope.md](ProjectScope.md)). |
| **Contribution Margin (per ride)** | Fare minus driver payout minus payment processing cost. The core unit-economics metric tracked in [Goals.md](Goals.md). |
| **Peak Season** | May–October, when tourist demand in Kashmir is highest. Contrasts with the quieter winter off-season. |
| **GBV (Gross Booking Value)** | The total value of all completed rides before any deductions (driver payout, union revenue-share, payment processing) — the top-line business metric, distinct from net revenue. |
| **NPS (Net Promoter Score)** | A customer-loyalty metric derived from asking riders how likely they are to recommend Zaroorat; tracked as a Customer KPI in [01_Business/BRD.md](../01_Business/BRD.md). |

## Product Terms

| Term | Definition |
|---|---|
| **Zone** | An admin-configurable geographic area used for pricing, driver dispatch, and reporting (e.g., "Srinagar Core," "Gulmarg"). |
| **Fixed-Fare Route** | A predefined origin-destination pair (typically a tourist route) with a fixed or narrow-range upfront fare, shown before booking confirmation. |
| **Fare Estimate** | The upfront price shown to a rider before confirming a booking, calculated from distance, vehicle type, zone rules, and any applicable union fare floor. |
| **Ride Type** | The vehicle category for a booking: Auto-rickshaw, Sedan, or SUV in V1 — chosen to match categories taxi unions already use. |
| **SOS** | The in-app emergency button that alerts Zaroorat operations (and optionally local authorities/emergency contacts) during an active trip. |
| **Live Trip Sharing** | A feature letting a rider share their real-time trip location and driver details with a chosen contact. |
| **MVP** | Minimum Viable Product — the V1 feature set defined in [ProjectScope.md](ProjectScope.md), scoped to Srinagar. |
| **Dispatch** | The process of matching a ride request to an available, eligible driver — see [01_Business/BusinessRules.md](../01_Business/BusinessRules.md) Matching & Dispatch Rules. |
| **ETA** | Estimated Time of Arrival — shown to the rider for driver pickup and to the driver/rider for trip completion. |

## Engineering & Documentation Terms

| Term | Definition |
|---|---|
| **ADR** | Architecture Decision Record — a document capturing a significant architecture choice, its context, and its rationale (see `04_Architecture/ArchitectureDecisionRecord.md`). |
| **HLD / LLD** | High-Level Design / Low-Level Design — the system-wide architecture (HLD) and the detailed per-component design (LLD). |
| **DDD** | Domain-Driven Design — the modeling approach used to define Zaroorat's core domain concepts (Ride, Driver, Union, Zone, etc.) before implementation. |
| **RBAC** | Role-Based Access Control — the permission model used in the admin console and backend APIs (see `07_Security/RBAC.md`). |
| **ERD** | Entity-Relationship Diagram — the visual/database schema representation (see `05_Database/ERDiagram.md`). |
| **Status Legend** | The `Not started` / `Draft v1` / `Reviewed` / `Stable` labels used at the top of every doc — defined in [README.md](README.md). |

## Regional Terms

| Term | Definition |
|---|---|
| **Zaroorat** | Urdu/Kashmiri for "need" or "necessity" — the product name, reflecting the app's positioning as essential local infrastructure rather than a discretionary convenience app. |
| **Valley** | Common shorthand for the Kashmir Valley, the core geography Zaroorat operates in (Srinagar and surrounding tourist areas). |
| **UPI** | Unified Payments Interface — India's real-time digital payment system; Zaroorat's primary cashless payment method alongside cash (see [ProjectScope.md](ProjectScope.md)). |
