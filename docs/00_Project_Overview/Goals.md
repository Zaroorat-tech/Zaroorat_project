# Goals

> Status: Reviewed — 2026-07-02

Goals are grouped by horizon. Each goal has a measurable target so Product, Business, and Engineering stay aligned on what "done" means. Targets are initial estimates to be revised once real usage data exists — flag them as assumptions, not commitments, until Phase 1 data lands.

## Business Goals

| Goal | Target | Why It Matters |
|---|---|---|
| Establish Zaroorat as the #1 ride-hailing app in Srinagar | 60%+ share of app-based rides within 18 months of launch | National players (Uber/Ola) have weak coverage — this is a winnable local category |
| Formalize taxi union partnerships | 5+ major Srinagar-area unions onboarded with revenue-share agreements in Year 1 | Union cooperation is the single biggest determinant of driver supply and market legitimacy |
| Achieve positive contribution margin per ride | Break-even unit economics (fare − driver payout − payment processing) by Month 9 | Avoid indefinite subsidy-funded growth in a market too small for VC-scale cash burn |
| Expand to tourist corridors | Live in Gulmarg, Pahalgam, and Sonamarg before the second tourist season (by Month 12) | Tourist routes carry higher fare value and are the least served by any competitor today |
| Diversify revenue beyond commission | Launch hotel/travel-partner booking channel generating 10%+ of gross bookings by Year 2 | Reduces total dependence on a single seasonal revenue stream |

## Product Goals

| Goal | Target | Why It Matters |
|---|---|---|
| Fast, reliable booking | 95th percentile driver-match time under 3 minutes in Srinagar core | Booking speed is the #1 driver of app retention over informal alternatives |
| Transparent tourist pricing | 100% of tourist-corridor rides show fixed upfront fare before confirmation | Directly attacks the bargaining/overcharging problem that damages trust today |
| Resilience to poor connectivity | Core booking flow (request → confirm → track) functions on 2G/3G and recovers gracefully from drops | Hill stations lose 4G regularly; this is not optional |
| Driver-side simplicity | New driver onboarding to first completed ride in under 48 hours | Many driver-partners are not tech-savvy; friction here directly caps supply growth |
| Trust and safety adoption | 90%+ of rides use live trip-sharing; SOS response acknowledged in under 60 seconds | Tourist-heavy, sometimes-remote routes make safety a retention driver, not just a compliance checkbox |

## Non-Functional / Platform Goals

- 99.9% platform uptime (relaxed vs. 99.99% enterprise targets given regional network variability — revisit as infra matures)
- Sub-2-second ride booking confirmation under normal connectivity
- 1-second live location update cadence for active trips
- AES-256 encryption for data at rest, TLS 1.2+ in transit
- Architecture that scales horizontally from a single-city launch to multi-region (J&K-wide) without a rewrite

## Year 1 Milestone Goals

1. **Month 0–3:** MVP live in Srinagar (customer app, driver app, admin console, cash + digital payment)
2. **Month 3–6:** First 2 taxi union partnerships signed; driver base ≥ 500 active drivers
3. **Month 6–9:** Break-even unit economics in Srinagar; safety features (SOS, trip sharing) fully live
4. **Month 9–12:** Launch in Gulmarg and Pahalgam ahead of tourist season; hotel/travel-partner booking channel in beta

## Non-Goals (For Now)

Explicitly out of scope for Year 1 to keep focus — see [ProjectScope.md](ProjectScope.md) for the full breakdown:

- Intercity routes (Srinagar–Jammu, Srinagar–Leh)
- Cargo/parcel delivery
- Expansion outside Jammu & Kashmir
- Building a proprietary payment wallet (use existing payment gateways/UPI first)
