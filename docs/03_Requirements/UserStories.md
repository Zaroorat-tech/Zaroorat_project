# User Stories

> Status: Reviewed — 2026-07-02

Format: `As a [persona], I want [capability], so that [benefit]`. Each story references the [FunctionalRequirements.md](FunctionalRequirements.md) (FR) it implements. Personas match [02_Product/PRD.md](../02_Product/PRD.md) Section 3.

## Local Rider

- **US-1** — As a local rider, I want to see the fare before I confirm my ride, so that I'm never surprised or overcharged. *(FR-6)*
- **US-2** — As a local rider, I want to track my driver's location in real time, so that I know when to head outside. *(FR-14)*
- **US-3** — As a local rider, I want to pay with cash if I don't have UPI set up, so that I'm not blocked from booking a ride. *(FR-20)*
- **US-4** — As a local rider, I want to cancel a ride I no longer need, so that I'm not charged for a trip that didn't happen. *(FR-7)*

## Tourist Rider

- **US-5** — As a tourist, I want a fixed price for my trip to Gulmarg before I book, so that I don't have to negotiate or worry about being overcharged. *(FR-8, BR-5)*
- **US-6** — As a tourist traveling to a remote hill station, I want to share my live trip with a family member, so that someone knows where I am. *(FR-33)*
- **US-7** — As a tourist, I want an SOS button that works even if my phone loses signal temporarily, so that I feel safe on unfamiliar routes. *(FR-31, FR-32)*
- **US-8** — As a tourist, I want the app to keep working if my connection drops on a mountain road, so that my booking isn't lost. *(FR-39, NFR-6)*

## Driver-Partner

- **US-9** — As a driver, I want to submit my documents and get verified quickly, so that I can start earning without a long wait. *(FR-25, FR-26, FR-27)*
- **US-10** — As a driver, I want to see exactly how much commission was taken from each ride, so that I trust the platform's payout math. *(FR-22, related to [01_Business/CommissionModel.md](../01_Business/CommissionModel.md))*
- **US-11** — As a driver affiliated with a union, I want my payout to route correctly per my union's agreement, so that I'm paid the way my union and I agreed. *(FR-24, FR-29)*
- **US-12** — As a driver, I want to mark a ride as cash-paid so my commission is tracked correctly even without a digital transaction. *(FR-20, FR-23)*
- **US-13** — As a driver, I want an SOS button of my own, so that I'm protected on remote or late-night trips too. *(FR-31)*

## Taxi Union Representative

- **US-14** — As a union representative, I want my drivers linked to my union profile in the system, so that our agreed commission split and payout routing apply correctly. *(FR-28, FR-29)*
- **US-15** — As a union representative, I want assurance that fare floors in my zone won't be undercut without our agreement, so that our drivers' earnings are protected. *(FR-17, BR-9)*

## Admin / Operations

- **US-16** — As an ops agent, I want a queue of pending driver verifications, so that I can approve or reject them quickly and unblock new drivers. *(FR-27)*
- **US-17** — As an ops agent, I want to see all active trips on a live map, so that I can spot and respond to anomalies (stalled trips, SOS alerts). *(FR-35)*
- **US-18** — As an ops agent, I want access to a trip's full audit trail when handling a dispute, so that I can resolve it fairly and quickly. *(FR-15, FR-36)*
- **US-19** — As a pricing admin, I want to configure zone fares and fare floors, so that pricing respects both market rates and union agreements. *(FR-16, FR-17, FR-30)*
- **US-20** — As a business analyst, I want basic KPI dashboards segmented by zone, so that I can track progress against break-even and expansion goals. *(FR-38, feeds [01_Business/BRD.md](../01_Business/BRD.md) Section 14)*

## Story Prioritization

Stories US-1 through US-4, US-9 through US-13, and US-16 through US-19 are MVP-scoped, matching [02_Product/MVP.md](../02_Product/MVP.md). Stories US-5 through US-8 (tourist-corridor-specific) and US-14/US-15 (formal union tooling) are Phase 2/3-scoped per [02_Product/ReleasePlan.md](../02_Product/ReleasePlan.md), though the basic union-linking capability (FR-28/FR-29) ships at MVP for the first pilot union.
