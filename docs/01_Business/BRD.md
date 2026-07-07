# Business Requirements Document (BRD)

> Status: Reviewed — 2026-07-02

This BRD is the comprehensive business case for Zaroorat: why it exists, the problem it solves, who it serves, how it makes money, and what success looks like commercially. Where a topic has enough independent depth to warrant its own document (pricing formulas, exact ADRs, per-rule detail), this BRD summarizes it and links out rather than duplicating it — but the narrative and structure needed to evaluate the business end-to-end live here.

Related: [Vision.md](../00_Project_Overview/Vision.md) · [Goals.md](../00_Project_Overview/Goals.md) · [ProjectScope.md](../00_Project_Overview/ProjectScope.md)

## 1. Executive Summary

Zaroorat is a ride-hailing platform for Jammu & Kashmir, launching in Srinagar and expanding into the Valley's tourist corridors (Gulmarg, Pahalgam, Sonamarg). The business opportunity exists because national ride-hailing players (Uber, Ola) have only weak, unreliable coverage in the region, and the existing market — dominated by regional taxi unions and informal/phone-based booking — has no reliable digital layer for discovery, transparent pricing, or driver reputation.

Zaroorat's core commercial thesis: **partner with taxi unions rather than compete against them**, digitize an already-functioning offline market, and capture value from (a) commission on rides, (b) improved pricing transparency that grows tourist ride volume, and (c) an eventual hotel/travel-partner booking channel.

## 2. Problem Statement

The Kashmir Valley's transport market works, but runs entirely outside any digital layer. Concretely, today:

- There is no reliable app-based ride booking option across most of J&K — Uber and Ola cover only part of Srinagar, and coverage is inconsistent even there.
- Fares are negotiated on the spot, phone-to-phone or curbside, with no reference price — riders (especially tourists) have no way to know if a quoted fare is fair.
- Taxi unions, who control the actual driver/permit supply, have no digital demand channel — they are disconnected from the app economy entirely, not competing within it.
- Tourists arriving in Srinagar or a hill station have no way to identify a trustworthy, vetted driver before getting in the vehicle.
- Drivers experience inconsistent, informally-brokered demand rather than a predictable stream of bookings.
- There is no live trip tracking, no digital payment option in most transactions, no persistent ride history, no rating/reputation system, and no dispute audit trail — the digital trust infrastructure that riders in other Indian cities take for granted doesn't exist here.

Zaroorat exists to close this gap without discarding the market structure that already works — the union system — by digitizing on top of it rather than replacing it.

## 3. Vision & Mission

**Vision:** Become the most trusted, locally-rooted mobility platform in Jammu & Kashmir — one that works with the region's existing taxi economy rather than against it.

**Mission:** Digitize point-to-point and tourist-corridor transportation across J&K by partnering with taxi unions, giving riders upfront transparent pricing and giving drivers a reliable, additional digital demand channel.

Full detail, including guiding principles for how this plays out in practice, lives in [Vision.md](../00_Project_Overview/Vision.md).

## 4. Business Objectives

| Objective | Success Measure | Reference |
|---|---|---|
| Win the Srinagar local-ride category | 60%+ share of app-based rides within 18 months | [Goals.md](../00_Project_Overview/Goals.md) |
| Build sustainable unit economics | Positive contribution margin per ride by Month 9 | [RevenueModel.md](RevenueModel.md) |
| Formalize the informal market | 5+ taxi unions under revenue-share agreements in Year 1 | [BusinessWorkflow.md](BusinessWorkflow.md) |
| Capture tourist-route revenue | Live in 3 tourist corridors before peak season, Year 1 | [ProjectScope.md](../00_Project_Overview/ProjectScope.md) |
| Diversify revenue beyond per-ride commission | Hotel/travel-partner channel ≥ 10% of gross bookings by Year 2 | [RevenueModel.md](RevenueModel.md) |

## 5. Unique Selling Proposition (USP)

Why Zaroorat, and not a generic ride-hailing clone or the informal status quo:

- **Union-first, not union-hostile** — the only platform designed to formalize taxi unions as partners with revenue share, rather than treating them as an obstacle to route around.
- **Built around Kashmir's actual vehicle categories** (Auto-rickshaw / Sedan / SUV) and fare patterns, not an imported template.
- **Tourist-corridor native** — fixed-fare routes to Gulmarg, Pahalgam, and Sonamarg designed in from the start, not bolted on later.
- **Upfront, transparent pricing** that eliminates on-the-spot bargaining, Zaroorat's clearest wedge against the informal market (see [CompetitorResearch.md](CompetitorResearch.md)).
- **Cash-and-digital hybrid by design**, not cash as an afterthought — reflecting real regional payment adoption (BR-6).
- **Safety-first**: in-trip SOS and live trip sharing are launch-blocking requirements, not roadmap items (BR-13).
- **Resilience for hill-station connectivity**, a gap no current competitor — local or national — has solved credibly (see [CompetitorResearch.md](CompetitorResearch.md)).

## 6. Market Analysis

### 6.1 Target Audience & Market

Full detail in [CompetitorResearch.md](CompetitorResearch.md); summary here:

- **Primary market:** Srinagar city residents needing daily local transport (students, professionals, families).
- **Secondary market:** Domestic and international tourists visiting the Kashmir Valley, concentrated in the May–October peak season, needing single rides and multi-day hires to Gulmarg, Pahalgam, and Sonamarg.
- **Tertiary market (future):** Hotels, houseboats, and travel agents who currently broker taxi bookings informally on behalf of guests.

### 6.2 Market Size (TAM / SAM / SOM)

No reliable public market-sizing data exists for this market yet (see [CompetitorResearch.md](CompetitorResearch.md) Open Research Questions) — the figures below are a sizing **framework**, not confirmed numbers. Business/Finance should populate this using J&K tourism department annual arrival data and Srinagar municipal population/vehicle-registration data before this section is used in any investor-facing context.

| Layer | Definition for Zaroorat | Sizing Inputs Needed |
|---|---|---|
| **TAM** (Total Addressable Market) | All motorized point-to-point trips taken in J&K, local + tourist | Total J&K population, annual tourist arrivals, average trips/person/year |
| **SAM** (Serviceable Available Market) | Trips within Zaroorat's planned operating zones (Srinagar + 3 tourist corridors) that are plausibly app-bookable | Srinagar urban population, tourist arrivals specifically to Gulmarg/Pahalgam/Sonamarg, smartphone/data penetration in-region |
| **SOM** (Serviceable Obtainable Market) | Share of SAM Zaroorat can realistically capture given union-supply constraints and the 18-month Objective in Section 4 | Driver supply achievable via union partnerships (see [BusinessWorkflow.md](BusinessWorkflow.md)), realistic ramp curve |

### 6.3 Competitive Landscape (Summary)

Uber and Ola have limited, inconsistent Srinagar-only coverage; a local pioneer (Aala Cabs) has validated app-based demand exists; the dominant incumbent structure is not a company but a network of regional taxi unions controlling permits and fares. Zaroorat's differentiation is being *the* platform built to work with that structure rather than against it. Full comparison in Section 15; full detail in [CompetitorResearch.md](CompetitorResearch.md).

## 7. Customer Personas

Illustrative composites to guide product and marketing decisions — directional, not based on formal user research yet. Refine with real interviews during Phase 1 (see [Roadmap.md](../00_Project_Overview/Roadmap.md)).

| | Local Resident | Tourist | Driver-Partner |
|---|---|---|---|
| **Profile** | Student, professional, or family member in Srinagar | Domestic or international visitor to the Valley, traveling solo/family/group | Auto-rickshaw, Sedan, or SUV owner-operator, independent or union-affiliated |
| **Ride pattern** | Frequent, short local trips | Infrequent but higher-value: airport transfer, sightseeing, hill-station corridor trips | N/A (supply side) |
| **Pain points today** | Inconsistent availability, no fixed pricing reference | No way to identify a trustworthy driver or fair price; language/local-knowledge gap | Inconsistent, informally-brokered demand; no digital income tracking |
| **Goals** | Fast, fairly-priced, reliable daily transport | Safe, transparent, hassle-free transport to well-known and remote destinations alike | Predictable earnings, more bookings without giving up union standing |

## 8. Stakeholders

| Stakeholder | Role / Interest |
|---|---|
| **Founders / Business Owner** | Overall commercial viability, funding, strategic direction |
| **Product & Engineering Team** | Translate business requirements into a working, maintainable platform |
| **Driver-Partners** | Earn a sustainable, predictable income through the platform |
| **Taxi Unions** | Protect existing route/fare authority while gaining a digital demand channel and revenue share |
| **Riders (Local + Tourist)** | Reliable, fairly priced, safe transportation |
| **Hotels & Travel Partners** | A dependable booking channel for guest transportation |
| **Local Transport Authorities / Regulators** | Compliance with permit, safety, and operating regulations in J&K |
| **Investors (future)** | Return on capital, growth trajectory, defensibility of the local-market position |

## 9. Business Model

| Block | Zaroorat's Answer |
|---|---|
| **Customer Segments** | Local Srinagar riders; domestic/international tourists; (future) hotels & travel partners |
| **Value Propositions** | Upfront transparent pricing; union-partnered driver supply; tourist-corridor fixed fares; cash+digital flexibility; in-trip safety |
| **Channels** | Customer & driver mobile apps; union-driven driver acquisition; (future) hotel/travel-partner referral channel |
| **Customer Relationships** | Self-service booking app; support/dispute resolution via Admin console and support team |
| **Revenue Streams** | Per-ride commission; fixed-fare tourist-route margin; (Year 2+) hotel/travel-partner booking fee — see Section 10 |
| **Key Resources** | Driver-partner network (union + independent), union relationships, brand trust with tourists, technology platform |
| **Key Activities** | Union partnership negotiation, driver onboarding/verification, ride matching & pricing, trust & safety operations |
| **Key Partners** | Taxi unions, (future) hotels/houseboats/travel agents, payment gateway/UPI provider, mapping/GPS provider |
| **Cost Structure** | Engineering & platform costs, driver incentive/subsidy spend, union revenue-share payouts, support operations, marketing/driver acquisition |

## 10. Revenue Model (Summary)

Full detail in [RevenueModel.md](RevenueModel.md), [PricingModel.md](PricingModel.md), and [CommissionModel.md](CommissionModel.md); summary here:

1. **Commission per ride** — Zaroorat takes a commission on each completed ride, with the rate potentially varying by zone/union agreement (see [CommissionModel.md](CommissionModel.md)).
2. **Fixed-fare tourist routes** — higher-value, higher-margin bookings on predefined tourist corridor routes.
3. **Hotel/travel-partner channel (Year 2+)** — a booking fee or revenue share from partner-originated bookings.
4. **Not in V1:** advertising, subscription/loyalty fees, in-house rider-facing payment wallet — deliberately excluded to keep the initial business model simple and fast to validate (see [ProjectScope.md](../00_Project_Overview/ProjectScope.md)).

## 11. Business Workflow (Summary)

The core operational loop, end to end:

```
Rider opens app → requests ride → dispatch matches nearest eligible driver
   → driver accepts → trip executes (pickup → drop) → payment & commission settlement
   → rider/driver rate each other
```

This is the in-app product flow. The business processes that make the commercial model work — union onboarding, driver onboarding, dispute resolution, pricing configuration, seasonal expansion, and payout reconciliation — are documented per-workflow in [BusinessWorkflow.md](BusinessWorkflow.md).

## 12. Operational Model

How the business runs day to day, once live:

- **Driver Onboarding & Verification** — document checks, background verification where available, activation gate (BR-11); see [BusinessWorkflow.md](BusinessWorkflow.md) Section 2.
- **Customer & Driver Support** — ticketed support with SLA and escalation (BusinessRules.md Support & SLA Rules); safety-flagged issues are expedited.
- **Finance & Settlement** — commission accrual, cash-receivable tracking, and driver payout cycles (BusinessWorkflow.md Section 9; BusinessRules.md Wallet & Settlement Rules).
- **Ride Monitoring & Live Ops** — Admin console visibility into active rides, disputes, and driver status (see [06_APIs/AdminAPI.md](../06_APIs/AdminAPI.md)).
- **Dispute Resolution** — trip audit trail review and resolution path (BusinessWorkflow.md Section 5; BR-14).

## 13. Business Rules (Summary)

Full detail in [BusinessRules.md](BusinessRules.md) (138 rules across 32 categories, spanning pricing, payments, ride lifecycle, dispatch, wallet, fraud, and more — three categories, Chat, Referral, and AI & Automation, are marked Future/not V1); the rules with the largest commercial impact:

- Fare floors in union-controlled zones must respect existing union agreements where required for cooperation — this is a negotiated constraint on pricing, not a pure algorithmic optimization.
- Cash payment must remain supported indefinitely alongside UPI; the business cannot assume full cashless adoption in this market.
- Driver commission terms may differ between independent drivers and union-affiliated drivers, per the terms of each union's revenue-share agreement.
- Fraud, safety, and data-privacy rules cannot be relaxed for commercial convenience without Business + Legal sign-off.

## 14. Key Performance Indicators (KPIs)

Aligned with [Goals.md](../00_Project_Overview/Goals.md).

**Business KPIs**
- Gross Booking Value (GBV) and net revenue (post driver-payout, post union revenue-share)
- Contribution margin per ride, tracked separately for local (Srinagar) vs. tourist-corridor rides
- Number of active taxi union partnerships and % of driver base covered by formal agreements
- Rider acquisition cost vs. rider lifetime value

**Customer KPIs**
- Ride completion rate, cancellation rate, average ETA
- Rider retention / repeat-ride rate, Net Promoter Score (NPS)

**Driver KPIs**
- Ride acceptance rate, completion rate
- Driver churn rate and average driver earnings per active day

**Operational KPIs**
- Support first-response SLA adherence (BR-32)
- Driver verification/approval turnaround time (target: <48 hours, see [BusinessWorkflow.md](BusinessWorkflow.md))

## 15. Competitor Analysis

| Feature | Uber | Ola | Aala Cabs | Zaroorat |
|---|---|---|---|---|
| Kashmir-wide focus | ❌ | ❌ | ⚠️ Srinagar-only | ✅ |
| Taxi union revenue-share integration | ❌ | ❌ | ❌ | ✅ |
| Tourist-corridor fixed fares | ❌ | ❌ | ⚠️ Limited | ✅ |
| Hill-station connectivity resilience | ❌ | ❌ | ❌ | ✅ (Phase 2 gate, see [Roadmap.md](../00_Project_Overview/Roadmap.md)) |
| Cash + digital hybrid payment | ⚠️ Digital-first | ⚠️ Digital-first | ✅ | ✅ |

Full detail, sourcing, and pricing observations in [CompetitorResearch.md](CompetitorResearch.md). Note per that document: no reliable public data exists on Aala Cabs' actual volume or funding — treat this table directionally, not as verified competitive intelligence.

## 16. SWOT Analysis

| | |
|---|---|
| **Strengths** | Union-first partnership model differentiates from every current competitor; deep local market fit (vehicle categories, fare patterns); safety and transparency as launch-blocking, not optional, requirements |
| **Weaknesses** | No existing brand recognition; unproven ability to formalize union partnerships at scale; small initial team relative to national players |
| **Opportunities** | No competitor has solved hill-station connectivity credibly; tourist segment has no reliable trusted-pricing option today; hotel/travel-partner channel largely untapped |
| **Threats** | Unions could resist formalization and block driver supply (see [RiskAnalysis.md](RiskAnalysis.md)); regulatory uncertainty in J&K; a faster-moving entrant could out-negotiate union partnerships first |

## 17. Go-To-Market Strategy

```
Driver recruitment (independent) → Taxi union partnerships (primary channel, see BusinessWorkflow.md §1)
   → Hotel/travel partnerships (tourist-segment channel, Phase 3+)
   → Localized digital marketing (Srinagar-first, then tourist-corridor)
   → Referral program (Future — not in V1 scope; see BusinessRules.md Referral Rules)
```

Union partnerships are the primary go-to-market motion, not a supporting one — driver supply through unions is the precondition for both local and tourist-corridor launches (see [Roadmap.md](../00_Project_Overview/Roadmap.md) Phase 1 and Phase 3 exit criteria).

## 18. Risks

Full detail in [RiskAnalysis.md](../01_Business/RiskAnalysis.md) (Business & Market, Product & Operational, and Financial risk registers, each scored Likelihood × Impact with an owner); top risks summarized here:

**Business & Market**
- Taxi unions perceive Zaroorat as a threat rather than a partner, blocking driver supply in key zones.
- Seasonal revenue concentration (tourist peak) creates cash-flow risk in winter months without an offsetting revenue line.
- Regulatory uncertainty around ride-hailing permits in Jammu & Kashmir.
- Low digital payment adoption slows the shift away from cash-only, informal transactions.

**Operational**
- Third-party dependency failure (maps/GPS provider, payment gateway, SMS/OTP provider) disrupts booking, payment, or authentication flows.
- Fraud vectors: fake/mocked GPS, duplicate accounts, promo abuse (see BusinessRules.md Fraud Prevention Rules).
- Hill-station connectivity makes the booking flow unreliable at tourist-corridor launch.

**Regulatory Compliance** (expanding BR-15)
- Transport/ride-hailing permit rules specific to J&K.
- Driver document and insurance requirements.
- Applicable tax treatment (GST) on commission revenue.
- Data privacy obligations for rider/driver PII (see [07_Security](../07_Security/) and BusinessRules.md Data Privacy Rules).
- Consumer protection requirements around fare disclosure and refunds.

## 19. Assumptions & Constraints

**Assumptions**
- Regulatory approval for ride-hailing operations in J&K is achievable within the Phase 1 timeline — to be confirmed with local transport authorities before Srinagar launch.
- At least a subset of taxi unions are open to formal partnership; go-to-market strategy must validate this early rather than assume it.
- Initial funding/runway is sufficient to reach break-even (targeted Month 9) without requiring large-scale subsidy-driven growth.
- A mapping/GPS provider with acceptable coverage and pricing for J&K, including hill stations, is available and commercially viable at Zaroorat's expected scale.
- At least one payment gateway supporting UPI is available and reliable for the region.
- Cellular connectivity, while patchy in hill stations, is sufficient to support a resilient (not full-offline) booking experience once Phase 2 connectivity work lands.

**Constraints**

| Constraint | Impact |
|---|---|
| Regulatory approval (J&K transport authorities) | Must be confirmed before Phase 1 launch — a launch gate, not a post-launch item (BR-15) |
| Union-set fare floors | Limits how much fare/dynamic-pricing flexibility the platform can offer in union-controlled zones (BR-2, BR-9) |
| Cash payment support | Adds settlement/reconciliation complexity — cash-collected commission must be tracked as a receivable (BR-7, BR-8) |
| Seasonal demand concentration | Phase 2 tourist-corridor launch must land before May 1 or the revenue benefit is deferred a full year (see Roadmap.md) |
| Hill-station connectivity | Booking flow must tolerate 2G/3G and intermittent drops before any tourist-corridor launch (Goals.md, M2.5) |

## 20. Dependencies

External systems the business model depends on — a failure in any of these has a direct commercial impact, not just a technical one:

| Dependency | Business Impact if Unavailable |
|---|---|
| Mapping/GPS provider | No route calculation, ETA, or fare distance calculation — booking is not possible |
| Payment gateway (UPI) | Digital payment fails; cash-only operation increases commission-collection risk (BR-7, BR-8) |
| SMS/OTP provider | Login and trip-start verification blocked where OTP is enabled (BusinessRules.md Authentication & OTP Rules) |
| Push notification service | Riders/drivers miss ride-state and SOS alerts (BusinessRules.md Notification Rules) |
| Driver document/background-verification source | Driver activation gate (BR-11) cannot be cleared, capping driver supply growth |

## 21. Scope Summary

Condensed from the authoritative source — [ProjectScope.md](../00_Project_Overview/ProjectScope.md) — which should be treated as the source of truth if this table and that document ever disagree.

| In Scope (V1) | Out of Scope (V1) |
|---|---|
| Customer, Driver, and Admin apps | Multi-day tourist itineraries & hotel-partner booking API (Year 2+) |
| Auto-rickshaw / Sedan / SUV ride types | Cargo/parcel delivery |
| Point-to-point booking + fixed-fare tourist routes | Intercity/cross-region routes (Jammu, Leh) |
| Cash + UPI payment | Rider-facing digital wallet (Section 10) |
| Driver verification & union onboarding | Full offline-first architecture (resilience only, not full offline) |
| SOS, live trip sharing, audit trail | Deep multi-language localization, loyalty/referral program, in-app chat (see BusinessRules.md Future-marked categories) |

## 22. Success, Launch & Exit Criteria

**Success Criteria (Phase 1 / Year 1)** — pulled from [Goals.md](../00_Project_Overview/Goals.md) Year 1 Milestone Goals, not separately invented here:
- Month 0–3: MVP live in Srinagar (customer app, driver app, admin console, cash + digital payment).
- Month 3–6: 2+ taxi union partnerships signed; driver base ≥ 500 active drivers.
- Month 6–9: Break-even unit economics in Srinagar; SOS and trip-sharing fully live.
- Month 9–12: Gulmarg and Pahalgam live ahead of tourist season; hotel/travel-partner channel in beta.

**Launch Criteria (Srinagar public launch)** — the actual gate, per [Milestones.md](../00_Project_Overview/Milestones.md) M1.1–M1.6: backend core services (auth, booking, matching, payments) live and passing integration tests; customer, driver, and admin apps functional end-to-end on staging; at least one real, paid ride completed outside test data. **Open item:** a minimum driver/vehicle count to launch publicly is not yet defined anywhere in this doc set — Business should set this explicitly before Phase 1 exit, rather than defaulting to an arbitrary number.

**Exit Criteria per Phase** — authoritative version lives in [Roadmap.md](../00_Project_Overview/Roadmap.md); summarized here for convenience:

| Phase | Exit Criteria |
|---|---|
| Phase 1 (Srinagar MVP) | App live and processing real rides in Srinagar with at least one taxi union piloting driver onboarding |
| Phase 2 (Break-even & Unions) | Srinagar operation break-even; connectivity resilience verified in real low-signal conditions |
| Phase 3 (Tourist Corridors) | All three tourist corridors live and taking bookings before May 1 of the target year |

## 23. Business Timeline

```
Phase 0: Documentation Foundation (current)
   → Phase 1: Srinagar MVP (Month 0–3)
   → Phase 2: Break-even & Union Partnerships (Month 3–9)
   → Phase 3: Tourist Corridor Expansion (Month 9–12, before peak season)
   → Phase 4: Beyond Year 1 (directional, not yet committed)
```

Full phase detail, gates, and the reasoning behind each timing decision: [Roadmap.md](../00_Project_Overview/Roadmap.md).

## 24. Future Roadmap

Directional only, beyond the committed Year 1 plan in [Roadmap.md](../00_Project_Overview/Roadmap.md) Phase 4 — not yet scoped or funded:

```
Srinagar + Tourist Corridors (Year 1, committed)
   → Intercity routes (Srinagar–Jammu, Srinagar–Leh)
   → Multi-day tourist package itineraries
   → Cargo/parcel delivery using idle winter driver capacity
   → Hotel/travel-partner channel as a distinct, scaled revenue line
```

These are explicitly **not** commitments — see [ProjectScope.md](../00_Project_Overview/ProjectScope.md) Explicitly Out of Scope for what's deliberately excluded from near-term planning, including expansion outside Jammu & Kashmir.

## 25. Glossary

Full shared vocabulary lives in [Glossary.md](../00_Project_Overview/Glossary.md) — don't duplicate it here. Terms most relevant to reading this BRD: **GBV** (Gross Booking Value), **NPS** (Net Promoter Score), **Dispatch** (the driver-matching process), **ETA** (Estimated Time of Arrival), **Contribution Margin**, and **Union-Controlled Zone** — all defined there.

## 26. Sign-off

| Role | Name | Status |
|---|---|---|
| Business Owner | — | Pending |
| Product Lead | — | Pending |
| Engineering Lead | — | Pending |

This BRD moves to "Reviewed" status once all three roles above have signed off.

**Pre-development architecture review:** completed 2026-07-03 — see [ReviewRemediationLog.md](../ReviewRemediationLog.md) for the findings, the design-level remediation applied, and the residual items to resolve before sign-off (chiefly: the sponsor must declare the scale target — regional MVP vs. hyperscale — per that log §1).
