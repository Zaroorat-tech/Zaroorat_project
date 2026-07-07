# Pricing Model

> Status: Reviewed — 2026-07-02

This document defines how a rider's fare is calculated. For how that fare is split between Zaroorat, drivers, and unions, see [CommissionModel.md](CommissionModel.md). For the underlying market fare data this model is calibrated against, see [CompetitorResearch.md](CompetitorResearch.md).

## Pricing Principle

**Upfront, transparent pricing before booking confirmation** — this is a core product commitment (see [Vision.md](../00_Project_Overview/Vision.md)), not just a pricing mechanic. Every ride shows a rider the fare (or a narrow estimated range) before they confirm, eliminating the on-the-spot bargaining that currently defines the market.

## Fare Components

| Component | Applies To | Notes |
|---|---|---|
| **Base Fare** | All rides | Covers pickup and minimum distance/time |
| **Distance Rate** | All rides | Per-kilometer rate, varies by ride type (Auto-rickshaw / Sedan / SUV) |
| **Time Rate** | All rides | Per-minute rate for time in traffic/waiting, secondary to distance in a low-congestion market like Srinagar |
| **Zone/Union Fare Floor** | Rides within a union-controlled zone | A minimum fare set by local agreement — the calculated fare cannot go below this floor (see [BusinessRules.md](BusinessRules.md)) |
| **Fixed Tourist-Route Fare** | Predefined tourist corridor routes (e.g., Srinagar–Gulmarg) | A flat, pre-agreed fare replaces the distance/time calculation entirely, matching how tourist taxi pricing already works in practice |
| **Seasonal Adjustment** | All rides, primarily tourist corridors | A bounded uplift during peak season (May–October), informed by observed market pattern of ~10–15% peak-season increases |
| **Weekend Adjustment** | All rides | A bounded uplift Friday–Sunday, when observed market demand and rates run higher |

## What Zaroorat Deliberately Does *Not* Do at V1

- **No uncapped real-time surge pricing.** Unbounded demand-based surge (as used by Uber/Lyft in dense urban markets) is a poor fit here: it would undermine the transparent-pricing trust commitment and is a natural flashpoint for conflict with union-set fare floors. Any dynamic adjustment is bounded and disclosed, not an open multiplier — formalized as the Dynamic Pricing Rules (BR-90 through BR-94) in [BusinessRules.md](BusinessRules.md), which also require every dynamically-adjusted fare to record which signal (traffic, weather, event, rush hour, holiday) triggered it.

  > **V1 scope decision (added 2026-07-03):** signal-based bounded dynamic pricing (BR-90–BR-93) is **deferred to Phase 2**. **V1 ships only seasonal and weekend adjustment** (the two components in the table above), which the `zone_rate_configs` schema already models. This removes the review-flagged ambiguity where the rules described traffic/weather/event multipliers the schema did not implement. BR-94 (no retroactive adjustment) holds in V1 regardless, via BR-3. See [RuleTraceabilityMatrix.md](RuleTraceabilityMatrix.md).
- **No per-rider or per-driver personalized pricing.**
- **No dynamic repricing after booking confirmation** — once a fare is shown and accepted, it does not change for reasons within Zaroorat's control (e.g., traffic, driver detour negotiation). Route deviation requested by the rider is handled as a separate, clearly disclosed adjustment.

## Ride Type Pricing Tiers

Matches the vehicle categories already used by local taxi unions (see [ProjectScope.md](../00_Project_Overview/ProjectScope.md)):

| Ride Type | Relative Price Tier | Primary Use Case |
|---|---|---|
| Auto-rickshaw | Lowest | Short local trips within Srinagar |
| Sedan | Mid | Standard local and tourist rides |
| SUV | Highest | Group/tourist travel, hill-station routes with rougher terrain |

## Zone-Based Pricing Configuration

Admin console configures pricing per zone (see `06_APIs/AdminAPI.md` and `04_Architecture` for implementation), allowing:

- Different base fare/distance rate per zone, reflecting local cost of operation and union agreements
- Fixed-fare route tables per tourist corridor
- Fare floor enforcement per union-controlled zone

## Currency & Display

All fares are displayed in INR (₹), inclusive of any applicable adjustments, before the rider confirms booking.

## Open Items for Pricing Committee Review

- Exact base fare and per-km rates by ride type and zone — to be set using [CompetitorResearch.md](CompetitorResearch.md) market data plus direct union negotiation, not unilaterally by Zaroorat.
- Exact bounds for seasonal/weekend adjustment percentages.
- Fixed fare table for each tourist-corridor route, to be finalized before Phase 3 launch (see [Roadmap.md](../00_Project_Overview/Roadmap.md)).
