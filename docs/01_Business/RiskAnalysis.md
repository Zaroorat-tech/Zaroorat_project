# Risk Analysis

> Status: Reviewed — 2026-07-02

Risks are scored Likelihood × Impact (Low/Medium/High) and owned by the function best positioned to mitigate them. Revisit this document at each phase gate in [Roadmap.md](../00_Project_Overview/Roadmap.md).

## Business & Market Risks

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| Taxi unions resist partnership, treat Zaroorat as a threat to their fare/route control | Medium | High | Lead with revenue-share terms that grow union income rather than replace it; pilot with one or two friendlier unions first (see [BusinessWorkflow.md](BusinessWorkflow.md)) | Business Development |
| Revenue concentration in peak tourist season creates winter cash-flow risk | High | Medium | Break-even target explicitly excludes tourist revenue (see [RevenueModel.md](RevenueModel.md)); explore winter-specific demand (e.g., future cargo/delivery, Phase 4) | Business / Finance |
| Regulatory uncertainty around ride-hailing permits in J&K | Medium | High | Confirm requirements with local transport authorities before Phase 1 launch (BRD.md assumption, BR-15) | Business / Legal |
| Low digital payment adoption slows cashless transition, raises commission-collection friction on cash rides | Medium | Medium | Cash support built in as a permanent feature (BR-6), not a workaround; commission reconciliation designed for cash from day one (BR-7, BR-8) | Product / Finance |
| Local incumbent (Aala Cabs) or a new entrant moves faster on union partnerships | Medium | Medium | Prioritize union outreach as the first business motion, not an afterthought after app launch (see [Roadmap.md](../00_Project_Overview/Roadmap.md) Phase 1) | Business Development |

## Product & Operational Risks

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| Hill-station connectivity makes the booking flow unreliable, damaging trust at tourist-corridor launch | High | High | Connectivity resilience is a Phase 2 exit gate before any tourist-corridor launch (Goals.md M2.5) | Engineering |
| Driver supply insufficient at tourist-corridor launch, riders open the app to no available cars | Medium | High | Recruit and onboard driver base ahead of public marketing (BusinessWorkflow.md Section 8, step 6) | Business Development / Product |
| Fare-floor rule (BR-2/BR-9) conflicts with real-time pricing logic in a way that under- or over-charges riders | Low | Medium | Explicit business rule + QA test coverage before any zone goes live with a fare floor | Engineering / QA |
| Safety incident (SOS/trip-sharing failure) during a remote tourist-corridor trip | Low | High | SOS must function under degraded connectivity (BR-13); safety features treated as launch-blocking, not post-launch (see [Vision.md](../00_Project_Overview/Vision.md)) | Engineering / Trust & Safety |

## Financial Risks

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| Break-even target (Month 9) missed due to lower-than-expected ride volume or higher-than-expected driver payout needed to win supply | Medium | High | Monthly unit-economics tracking from Month 1; early warning triggers a pricing/commission review (see [RevenueModel.md](RevenueModel.md)) | Finance / Business |
| Union revenue-share terms negotiated too generously to win early partnerships, compressing margin long-term | Medium | Medium | Commission terms bounded by a defined negotiation range, reviewed by Business before signing (see [CommissionModel.md](CommissionModel.md)) | Business |

## Risk Review Cadence

- Reviewed at every phase gate defined in [Roadmap.md](../00_Project_Overview/Roadmap.md) (end of Phase 1, Phase 2, Phase 3).
- Any risk that materializes should be logged with actual impact and response, turning this into a living record rather than a one-time exercise.
