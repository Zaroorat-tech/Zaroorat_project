# Revenue Model

> Status: Reviewed — 2026-07-02

## Revenue Streams
| Stream | Description | Phase | Priority |
|---|---|---|---|
| **Ride Commission** | Percentage of each completed ride's fare, retained by Zaroorat | Phase 1 (Srinagar MVP) | Primary — carries the business at launch |
| **Tourist Fixed-Fare Routes** | Same commission mechanism, applied to higher-value fixed-fare tourist-corridor bookings | Phase 3 | Primary, higher margin per ride |
| **Hotel / Travel-Partner Channel** | Booking fee or revenue share on rides originated through partner hotels/travel agents | Phase 4 (Year 2 target) | Secondary — diversification, not launch-critical |
| **Cargo / Parcel Delivery** | Commission on deliveries using idle driver capacity in low-demand winter periods | Phase 4, not yet committed | Exploratory |

Explicitly excluded from V1 (see [ProjectScope.md](../00_Project_Overview/ProjectScope.md)): advertising, subscription/loyalty fees, in-house payment wallet float. These may be revisited once the core commission business is proven.

## Why Commission-First

A single, well-understood revenue mechanism (commission per ride) keeps the business model easy to explain to drivers and unions during a trust-building phase, and easy to measure for break-even tracking (see [Goals.md](../00_Project_Overview/Goals.md)). Layering in additional revenue streams before the core loop is proven would make it harder to isolate what's actually working.

## Seasonality and Revenue Concentration

Kashmir's ride-hailing revenue is not evenly distributed across the year:

- **Peak season (May–October):** Tourist-corridor rides carry higher average fare value and are the primary revenue growth driver.
- **Off-season (November–April):** Revenue is expected to concentrate in Srinagar local rides, at lower average value.

This is a known structural risk (see [RiskAnalysis.md](RiskAnalysis.md)) — the business must reach break-even on Srinagar local-ride economics alone (per [Goals.md](../00_Project_Overview/Goals.md) Month 9 target) rather than depending on tourist season to cover fixed costs.

## Revenue Split (Illustrative — to be finalized in commercial negotiation)

| Party | Independent Driver | Union-Affiliated Driver |
|---|---|---|
| Driver / Union take-home | ~80% | ~75–80%, split further per union agreement |
| Zaroorat commission | ~20% | ~20–25% before union-internal split |

Exact rates depend on per-union negotiated agreements — see [CommissionModel.md](CommissionModel.md) for the detailed structure and [BusinessRules.md](BusinessRules.md) for constraints on how much this can vary by zone.

## Path to Break-even

Per [Goals.md](../00_Project_Overview/Goals.md), the Month 9 break-even target assumes:

1. Sufficient Srinagar ride volume at the committed commission rate to cover driver payouts, payment processing fees, and platform operating costs.
2. No reliance on tourist-season revenue to hit break-even — tourist revenue is treated as growth/expansion fuel, not a survival requirement.
3. Payment processing costs kept low by supporting UPI (low transaction fees) alongside cash, rather than a costlier proprietary wallet.

## Metrics Owned by This Document

- Gross Booking Value (GBV)
- Net revenue (GBV minus driver/union payout)
- Average fare value, split by Srinagar-local vs. tourist-corridor rides
- Revenue concentration ratio (peak season vs. off-season)

These roll up into the KPIs defined in [BRD.md](BRD.md) Section 14.
