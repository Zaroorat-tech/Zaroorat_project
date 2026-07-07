# Feature Spec — Ride Booking

> Status: Approved (pilot) · Feature ID: FEAT-01 · Version: 1.0 · Owner: — · Last updated: 2026-07-04

The core loop: a rider requests a ride, sees an upfront fare, confirms, is matched to the nearest eligible driver, and the trip runs through its lifecycle to completion. This is the reference feature spec — a **composition** over the horizontal docs (see [../README.md](../README.md)), not a restatement of them.

**Scope boundary with adjacent features:** payment *capture/commission* is delegated to the Payments feature (this feature hands off via the `RideCompleted` event); SOS/trip-share is the Trust & Safety feature (reacts to `RideStarted`). This spec owns request → dispatch → trip lifecycle → cancellation → close.

## 1. Problem Statement
Kashmir has no reliable app-based booking with upfront, transparent pricing; fares are negotiated curbside with no reference price ([BRD.md](../../01_Business/BRD.md) §2). Without a trustworthy request→match→track→complete loop, there is no product. If we don't solve it, riders keep bargaining with informal supply and Zaroorat has nothing to build the rest of the platform on.

## 2. Goals & Scope
- **Primary goal:** a rider completes a booking end-to-end — fare shown before confirm, matched to the nearest eligible driver within target time, trip tracked live to completion.
- **In scope (V1):** point-to-point local booking; upfront estimate; dispatch with re-dispatch on decline/timeout; the BR-56 trip lifecycle; live tracking; cancellation with reason/fee. Fixed-fare tourist routes are **V1-built, Phase-3-launched** (BR-5, gated).
- **Out of scope / deferred:** signal-based dynamic pricing (P2), coupons (P2), multi-stop/scheduled rides (Future) — per [RuleTraceabilityMatrix.md](../../01_Business/RuleTraceabilityMatrix.md). Payment capture → Payments feature. SOS → Safety feature.
- **Actors:** Local Rider, Tourist Rider ([CustomerJourney.md](../../02_Product/CustomerJourney.md)); Driver ([DriverJourney.md](../../02_Product/DriverJourney.md)).

## 3. Functional Requirements  → [FunctionalRequirements.md](../../03_Requirements/FunctionalRequirements.md)
- **FR-4 / FR-5** set pickup/drop-off and ride type · **FR-6** upfront fare before confirm (booking disabled until shown) · **FR-7** cancel with reason code.
- **FR-9** match to nearest verified driver · **FR-10** driver accept/reject in a response window · **FR-11** re-dispatch on reject/timeout · **FR-12** notify + allow retry when none found.
- **FR-13** driver advances BR-56 status, no skips · **FR-14** live location + ETA · **FR-15** persist full trip record incl. route.
- **FR-16–FR-19** fare = base+distance+time, floor enforced, bounded adjustment, no post-confirm repricing.
- **FR-8** *(Phase 2/3)* fixed-fare tourist route selection.

## 4. Non-Functional Requirements (validation gates)  → [NonFunctionalRequirements.md](../../03_Requirements/NonFunctionalRequirements.md)
- **NFR-1** booking confirmation < 2s (4G/WiFi) · **NFR-3** 95p match time < 3 min (Srinagar core) · **NFR-4** fare calc < 500ms server-side · **NFR-6** booking tolerates 2G/3G drops, no data loss / no duplicate ride · **NFR-2** tracking renders at 1s cadence via interpolation over 2–5s pings.

## 5. Business Rules (all V1 unless noted)  → [BusinessRules.md](../../01_Business/BusinessRules.md)
- Pricing: **BR-1** upfront display · **BR-2** fare floor · **BR-3** no post-confirm repricing · **BR-4** bounded seasonal/weekend · **BR-5** fixed-fare routes.
- Dispatch: **BR-16** accept timeout · **BR-19** nearest-eligible-first · **BR-20** auto re-dispatch · **BR-21** union-zone rotation *(P2)*.
- Lifecycle: **BR-56** 11-state machine · **BR-57** no skips · **BR-58** no restart after complete · **BR-60** one active ride/rider · **BR-61** immutable core identity.
- Driver eligibility: **BR-62** one active ride/driver · **BR-63** offline excluded · **BR-66** good standing (verified + vehicle OK).
- Location/zones: **BR-72** pickup in supported zone · **BR-73** destination bounded · **BR-74** GPS accuracy gate before start · **BR-76** geofenced corridor match.
- **BR-80** trip-start OTP where enabled · Cancellation: **BR-83–BR-89** (fee schedule, driver-cancel never charges rider, reason code always).

## 6. Design & Data Flow
- **Services:** ride-service (orchestrator + state machine + dispatch worker), pricing-service (fare), geography-service (zone resolve, BR-72/73), location-service (Redis GEO nearest, BR-19), driver-service (eligibility). See [Microservices.md](../../04_Architecture/Microservices.md) dispatch design + [LLD.md](../../04_Architecture/LLD.md).
- **Sequence:** [SequenceDiagrams.md](../../04_Architecture/SequenceDiagrams.md) UC-1 · **Data flow:** [DataFlow.md](../../04_Architecture/DataFlow.md) Ride Booking.
- **Events (via outbox):** emits `RideRequested`, `DriverAccepted`, `DriverArrived`, `RideStarted`, `RideCompleted`, `RideCancelled`; consumes `DriverWentOffline`. See [EventArchitecture.md](../../04_Architecture/EventArchitecture.md) — publish is via the transactional `outbox`, never in-band.

## 7. API Contracts  → [RideAPI.md](../../06_APIs/RideAPI.md)
- `POST /rides/estimate` (ZRT-1001) · `POST /rides` (Idempotency-Key; ZRT-1002, ZRT-2004) · `GET /rides/{id}` · `GET /rides/{id}/tracking` · `POST /rides/{id}/cancel` (ZRT-2002) · `PATCH /rides/{id}/status` driver (ZRT-2002) · `POST /rides/{id}/accept` (ZRT-2001 race guard) · `POST /rides/{id}/reject`.
- Internal: geography `GET /geo/resolve-zone`; location `GET /internal/drivers/nearest`; driver eligibility check.

## 8. Database  → [Schema.md](../../05_Database/Schema.md) · [IndexStrategy.md](../../05_Database/IndexStrategy.md)
- **Primary writer of:** `rides`, `ride_state_transitions`, `ride_offers`, `ride_cancellations`, `ride_gps_traces`, ride-service `outbox`.
- **Reads/consumes:** `fares` (pricing), `zones`/`geofenced_routes` (geography), `driver_last_locations` (location), driver eligibility (driver-service).
- Concurrency enforced by partial-unique indexes (BR-60/BR-62) + `idx_ride_offers_driver_status`; spatial via GiST/Redis GEO.

## 9. Constraints & Assumptions
- **Constraints:** no cross-service FK — driver/fare/zone referenced by UUID + event/outbox ([Microservices.md](../../04_Architecture/Microservices.md)). Dispatch accept-race resolved by Redis `SET NX` lock + conditional `UPDATE ride_offers` (ADR-007, [Microservices.md](../../04_Architecture/Microservices.md) dispatch design). Fare immutable once attached (BR-3, DB trigger). Offline-tolerant not offline-first (ADR-004).
- **Assumptions:** Redis GEO available (PostGIS `ST_DWithin` fallback if not); pricing config cached ([Caching.md](../../09_Backend/Caching.md)); at least one driver online in-zone for a match.

## 10. Edge Cases & Error Handling  → [ErrorScenarios.md](../../03_Requirements/ErrorScenarios.md)
- **ES-1** no driver in target → notify + retry/cancel, `cancellation_reason=no_driver_found` (fee-free BR-85).
- **ES-2** connectivity lost pre-confirm → preserve inputs locally, resume (FR-39).
- **ES-3** lost after confirm, before match → server keeps matching, no duplicate ride (idempotency key).
- **ES-4** matched driver goes unreachable pre-accept → treat as reject, re-dispatch (FR-11).
- **ES-5** rider cancels after driver approaching → notify driver, apply BR-83–BR-89 fee, record in `ride_cancellations`.
- **ES-6** pricing engine fails → block confirmation (BR-1 > failed booking).
- **ES-16** two riders → one driver race → at-most-one active assignment; loser gets ZRT-2001, re-dispatch.
- **ES-17** driver app crash mid-trip → state persists server-side, resume from last state.
- **ES-18/ES-19** hill-station drops → queue+batch-sync; distinguish "no connection" from "no drivers".

## 11. Testing & Validation  → [TestingStrategy.md](../../11_Testing/TestingStrategy.md)
- **Unit:** state-machine transition guards (BR-56/57), fare pipeline (BR-2/4), cancellation-fee logic (BR-83–89).
- **Integration (real DB):** full UC-1 across ride/geography/pricing/location/driver ([IntegrationTesting.md](../../11_Testing/IntegrationTesting.md)); idempotent create (FR-39); partial-unique-index enforcement of BR-60/BR-62.
- **Contract:** ride↔pricing, ride↔location, ride↔driver REST contracts + event schemas consumers rely on.
- **Chaos/resilience:** kill a location-service replica + Redis node mid-dispatch → PostGIS fallback, degrade not fail (NFR-6); kill outbox relay → no lost `RideCompleted` ([SecurityTesting.md](../../11_Testing/SecurityTesting.md), [LoadTesting.md](../../11_Testing/LoadTesting.md)).
- **BR-traceability:** each V1 BR above must have ≥1 named test (per README DoD).

## 12. Acceptance Criteria (the "done" contract)  → [AcceptanceCriteria.md](../../03_Requirements/AcceptanceCriteria.md)
1. A logged-in rider sets pickup/drop/type and sees a fare **before** any confirm control is enabled (BR-1/FR-6). Confirm is impossible without a displayed fare.
2. In a union-controlled zone the shown fare is never below the configured floor (BR-2 / AC-2).
3. On confirm, exactly one `rides` row is created; a retried request with the same Idempotency-Key returns the original ride, never a duplicate (FR-39/NFR-6).
4. The rider is matched to the nearest eligible (online, verified, vehicle-OK, not-on-a-trip) driver; if that driver rejects/times out, the next is offered automatically without rider action (BR-19/BR-20).
5. Two simultaneous accepts for the same driver → exactly one wins; the other gets ZRT-2001 and re-dispatches (ES-16).
6. The trip advances only through valid BR-56 transitions; an attempt to skip a state is rejected (BR-57/ZRT-2002).
7. Live driver location and ETA render during approach and trip (FR-14) at ~1s cadence (NFR-2).
8. On completion, a `RideCompleted` event is published via the outbox exactly once in effect (no loss on crash), and the full trip record incl. GPS route is persisted (FR-15/BR-14).
9. A rider cancellation records a reason and the correct fee per BR-83–BR-89; a driver cancellation never charges the rider (BR-84).
10. When no driver is found, the rider is told explicitly and offered retry/cancel — never an indefinite spinner (ES-1); the ride closes fee-free (BR-85).
11. Booking confirmation completes < 2s and fare calc < 500ms under normal connectivity (NFR-1/NFR-4), measured.

## 13. Task Breakdown
> Small, independently buildable; hand to a developer / Claude Code one at a time. Each traces to a section/ID.

- **T-1** ride-service skeleton: `rides` + `ride_state_transitions` schema, migrations, repository (BR-56 enum). *(§8)* — **build sub-plan: [T-1.build.md](T-1.build.md)** (T-1.1 … T-1.4).
- **T-2** BR-56 state machine with transition guards + `ride_state_transitions` audit writes (BR-57). *(§5,§10 ES-17)* — **build sub-plan: [T-2.build.md](T-2.build.md)** (T-2.1 … T-2.4).
- **T-3** `POST /rides/estimate`: call geography resolve-zone → pricing estimate; enforce "fare before confirm" contract. *(FR-6/BR-1, ES-6)* — **build sub-plan: [T-3.build.md](T-3.build.md)** (T-3.1 … T-3.4).
- **T-4** `POST /rides` create with Idempotency-Key store + partial-unique active-ride index (BR-60). *(FR-39, ES-3)* — **build sub-plan: [T-4.build.md](T-4.build.md)** (T-4.1 … T-4.5).
- **T-5** location-service `GET /internal/drivers/nearest` (Redis GEO) + PostGIS fallback. *(BR-19, NFR-6)* — **build sub-plan: [T-5.build.md](T-5.build.md)** (T-5.1 … T-5.4).
- **T-6** dispatch worker: `ride_offers` + Redis `SET NX` lock + conditional accept; timeout/re-dispatch job (BR-16/20). *(ES-16, ES-4)* — **build sub-plan: [T-6.build.md](T-6.build.md)** (T-6.1 … T-6.5).
- **T-7** driver status endpoints (accept/reject/PATCH status) wired to the state machine; one-active-ride/driver index (BR-62). — **build sub-plan: [T-7.build.md](T-7.build.md)** (T-7.1 … T-7.4).
- **T-8** `GET /rides/{id}` + `GET /rides/{id}/tracking`; location ingest `POST /drivers/{id}/location`. *(FR-14/NFR-2)* — **build sub-plan: [T-8.build.md](T-8.build.md)** (T-8.1 … T-8.4).
- **T-9** cancellation: `POST /rides/{id}/cancel` + `ride_cancellations` fee logic (BR-83–89). *(ES-5)* — **build sub-plan: [T-9.build.md](T-9.build.md)** (T-9.1 … T-9.5).
- **T-10** `ride_gps_traces` capture + `RideCompleted`/lifecycle events via the transactional outbox + relay. *(§6, FR-15)* — **build sub-plan: [T-10.build.md](T-10.build.md)** (T-10.1 … T-10.4).
- **T-11** tests: unit (state machine, fare, cancel), integration (UC-1, idempotency, index enforcement), contract, chaos (Redis/relay kill). *(§11)* — **build sub-plan: [T-11.build.md](T-11.build.md)** (T-11.1 … T-11.5).
- **T-12** wire NFR instrumentation (booking p95, fare p95, match time) to dashboards ([Monitoring.md](../../12_Deployment/Monitoring.md)). — **build sub-plan: [T-12.build.md](T-12.build.md)** (T-12.1 … T-12.4).

## Definition of Done
Per [../README.md](../README.md): all 11 acceptance criteria pass; every ES-x above behaves as specified; NFR-1/3/4/6 measured within budget; each V1 BR has a passing test; outbox-no-loss + accept-race tests green; horizontal docs remain consistent with what shipped.
