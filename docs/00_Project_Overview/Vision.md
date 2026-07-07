# Vision

> Status: Reviewed — 2026-07-02

## What is Zaroorat?

Zaroorat ("need" / "necessity" in Urdu-Kashmiri) is a ride-hailing platform built specifically for Jammu & Kashmir, starting with Srinagar and expanding to the Valley's tourist corridors — Gulmarg, Pahalgam, Sonamarg, and Baramulla-Anantnag-adjacent towns. It connects riders with local drivers through a mobile app (customer + driver apps) and a web-based admin console, covering everyday intra-city travel as well as multi-day tourist taxi hire.

Zaroorat is not built as a copy-paste of Uber/Ola for a new city. Kashmir's mobility market has a structure most ride-hailing playbooks don't account for: fares and routes are governed by regional **taxi unions**, national platforms have only token presence in Srinagar and none in the hill stations, demand is sharply seasonal (tourist peak May–October, subdued winters), and network connectivity is unreliable outside city cores. Zaroorat's product and go-to-market are designed around these realities rather than against them.

## Why Are We Building It?

- **A real gap, not a hypothetical one.** Uber and Ola have limited, unreliable coverage in Srinagar and no meaningful presence in Gulmarg, Pahalgam, or Sonamarg. Tourists and residents alike fall back on informal negotiation, phone-based booking, or hotel-arranged taxis with opaque pricing.
- **Opaque, inconsistent pricing hurts trust.** Fares vary by union, by season, by how well a rider can negotiate — tourists in particular routinely overpay, which damages Kashmir's tourism reputation as much as it hurts riders.
- **Drivers are underserved by technology, not by demand.** Local taxi unions already control healthy ride volumes; what's missing is a reliable digital layer for discovery, dispatch, cashless payment, and reputation — not a wholesale replacement of the union system.
- **Seasonality creates a solvable planning problem.** Summer tourist surges and winter demand troughs are predictable. A platform with good data can smooth driver earnings and rider availability across the year better than informal dispatch can.

## Who Are the Users?

| User | Description | Primary Need |
|---|---|---|
| **Local Resident** | Daily commuters, students, families in Srinagar and satellite towns | Fast, fair-priced, safe local rides |
| **Domestic & International Tourist** | Visitors booking single rides or multi-day hires to Gulmarg, Pahalgam, Sonamarg | Transparent upfront pricing, trustworthy drivers, no bargaining |
| **Driver-Partner** | Individual drivers and taxi-union-affiliated drivers with sedans, SUVs, and autos | Steady bookings, fair commission, fast payouts, low-friction onboarding |
| **Taxi Union / Fleet Operator** | Existing regional unions that control local permits and routes | A digital channel that grows their volume without undermining their authority over local routes and pricing floors |
| **Hotel & Travel Partner** | Hotels, houseboats, travel agents who currently broker taxi bookings for guests | Reliable booking API/portal to route guest trips through vetted drivers |
| **Admin / Operations Team** | Zaroorat's internal team managing drivers, disputes, pricing, and safety | Full visibility and control over the marketplace |

## Guiding Principles

1. **Work with taxi unions, not around them.** Long-term success depends on onboarding unions as partners with revenue share and route respect, not fighting entrenched local structures that control permits.
2. **Design for weak connectivity.** Offline-tolerant booking, SMS/USSD fallback for ride confirmation, and low-bandwidth app performance are core requirements, not edge cases — hill stations regularly lose 4G.
3. **Price transparently, every time.** Upfront fixed or estimated fares before booking, especially for tourist routes, to eliminate on-the-spot bargaining.
4. **Safety is the product, not a feature.** Given the tourist-heavy, sometimes remote routes, driver verification, live trip sharing, SOS, and route monitoring are foundational, not V2 add-ons.
5. **Build for two seasons.** The product, driver incentives, and unit economics must work in both the May–October tourist peak and the quieter winter months.

## Future Vision (3–5 Years)

Zaroorat becomes the default way to move around Jammu & Kashmir — the trusted layer between riders, drivers, taxi unions, and the tourism economy. Beyond point-to-point rides, Zaroorat expands into:

- **Multi-day tourist packages** (fixed-itinerary Valley tours, airport transfers, houseboat/hotel pickup bundles)
- **Intercity routes** connecting Srinagar, Jammu, and Leh corridors
- **Cargo/parcel delivery** using idle driver capacity in off-peak winter months
- **A trust layer for the wider region** — verified-driver and transparent-fare data that hotels, tour operators, and government tourism boards can plug into

## Success Metrics (North Star)

- **North Star Metric:** Weekly completed rides in Jammu & Kashmir
- Monthly Active Riders and Monthly Active Drivers, tracked separately for Srinagar (daily-commute) vs. tourist-corridor (Gulmarg/Pahalgam/Sonamarg) segments
- Ride completion rate and average driver response time
- Driver retention and average driver earnings per active day (must beat informal/union-only baseline)
- Rider trust indicators: repeat booking rate, in-app safety feature usage, complaint/dispute rate
- Number of taxi unions formally onboarded as revenue-sharing partners
