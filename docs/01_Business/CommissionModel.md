# Commission Model

> Status: Reviewed — 2026-07-02

Defines how fare revenue (calculated per [PricingModel.md](PricingModel.md)) is split between Zaroorat, drivers, and taxi unions. This is the most commercially and politically sensitive document in the Business folder — commission terms are the main lever for winning union cooperation (see [Vision.md](../00_Project_Overview/Vision.md) guiding principles).

## Commission Structure Overview

| Driver Type | Zaroorat Commission (illustrative) | Notes |
|---|---|---|
| **Independent Driver** (no union affiliation) | ~20% of fare | Standard rate, comparable to typical ride-hailing commission ranges |
| **Union-Affiliated Driver** | ~20–25% of fare, collected by Zaroorat, with an agreed portion routed to the union | Exact split negotiated per union agreement (see [BusinessWorkflow.md](BusinessWorkflow.md) for the onboarding/negotiation process) |

These figures are starting points for negotiation, not fixed commitments — final rates depend on union bargaining position, local market conditions, and competitive pressure from Aala Cabs and others (see [CompetitorResearch.md](CompetitorResearch.md)).

## Why Commission Varies by Union

Unions differ in bargaining power, existing driver loyalty, and control over permits in their territory. A single flat national-style commission rate (as a large-market platform might use) risks either overpaying dominant unions or failing to win over smaller ones. Per-union negotiated terms, within a bounded range, let Zaroorat close partnerships faster in Phase 1–2 (see [Roadmap.md](../00_Project_Overview/Roadmap.md)) without a one-size-fits-all rate blocking deals.

## Commission Application by Ride Type

| Ride Category | Commission Basis |
|---|---|
| Standard local ride (Srinagar) | Commission on calculated fare per [PricingModel.md](PricingModel.md) |
| Fixed-fare tourist route | Commission on the fixed route fare |
| Union-controlled zone with fare floor | Commission calculated on the actual charged fare (which respects the floor), not a separately negotiated amount |

## Payout Terms

- Driver payouts settle on a recurring cycle (cadence to be finalized with Payments/Finance — see `09_Backend/BackgroundJobs.md` for the payout job architecture once specified).
- Union-affiliated drivers may have payouts routed through the union per that union's agreement, or paid directly to the driver with a separate union settlement — this varies by union and must be captured explicitly in each signed agreement.
- Cash-collected rides still accrue Zaroorat's commission as a receivable, reconciled against the driver's digital payout balance — cash cannot be allowed to bypass commission accounting.

## Guardrails

- Commission rate changes to an existing signed union agreement require renegotiation, not unilateral platform-side adjustment — this protects the trust that Phase 1–2 union onboarding depends on.
- Commission structure must remain simple enough to explain to a driver in one conversation during onboarding (see [Goals.md](../00_Project_Overview/Goals.md) 48-hour onboarding target) — avoid tiered/conditional commission schemes that are hard to communicate.

## Open Items

- Final commission percentages by union, to be filled in as each agreement is signed (tracked operationally, not in this document, to avoid this doc going stale — see [BusinessWorkflow.md](BusinessWorkflow.md)).
- Payment processing fee absorption: whether UPI transaction fees are absorbed by Zaroorat's commission or passed through — to be decided before Phase 1 launch, as it directly affects the break-even calculation in [RevenueModel.md](RevenueModel.md).
