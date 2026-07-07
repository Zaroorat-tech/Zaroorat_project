# Feature Spec — Trust & Safety (SOS / Trip-Share)

> Status: In Review · Feature ID: FEAT-05 · Version: 0.2 · Owner: — · Last updated: 2026-07-07
>
> *Spec-review gate (2026-07-07): automated checks passed — `sos_events`, `ratings`, `emergency_contacts`, and the `SOSTriggered`/`RideStarted` events resolve; cited BRs are V1. Two findings closed in v0.2: (1) the trip-share table is `trip_share_sessions`, not `trip_shares` — corrected; (2) `driver_rating_summary` is owned by **driver-service** and maintained by consuming the `RatingSubmitted` event (schema note) — this feature owns `ratings` and **publishes `RatingSubmitted`**, it does not write the summary. Pending Product + Tech Lead approval.*

An always-available SOS control during any active trip that fans out to Ops and the user's emergency contacts — **even offline**, queued and guaranteed on reconnect — plus live trip-sharing with a chosen contact and post-trip two-way ratings. Safety rules are **V1 by definition** (relaxing them requires Business + Legal sign-off). This spec **composes** the horizontal docs (see [../README.md](../README.md)); it does not restate them.

**Scope boundary with adjacent features:** the trip lifecycle and `RideStarted`/`RideCompleted` events belong to [ride-booking](../ride-booking/SPEC.md) — this feature *reacts* to them (SOS/share are only active during a live trip). Emergency-contact records live in identity-service ([auth-onboarding](../auth-onboarding/SPEC.md) owns the table; this feature is the primary *reader*). Trip-start OTP (BR-80) is a ride-booking concern.

## 1. Problem Statement
Riders and drivers operate in zones with intermittent-to-no connectivity (hill-station corridors), which is exactly where a safety incident is least recoverable — so a safety control that only works online is worse than useless because it creates false confidence ([ErrorScenarios.md](../../03_Requirements/ErrorScenarios.md) ES-13). SOS must be reachable at all times, transmit the moment connectivity returns, and reach Ops **and** the user's contacts simultaneously ([BusinessRules.md](../../01_Business/BusinessRules.md) BR-97). Without offline-guaranteed SOS, live trip-sharing, and an accountability loop (ratings), Zaroorat cannot claim to be safe. If we don't solve it, the first serious incident is unattended.

## 2. Goals & Scope
- **Primary goal:** during any active trip, either party can trigger SOS and have it reach Ops + emergency contacts with trip context within the acknowledgment window (even after an offline delay), share the live trip with a contact, and rate the trip afterward.
- **In scope (V1):** SOS control always available during active trip (BR-13/FR-31); offline queue + guaranteed reconnect delivery (FR-32/NFR-7); SOS fan-out to multiple emergency contacts + Ops (BR-97); live trip-sharing with SMS fallback (FR-33/ES-14); two-way ratings — one per side per trip (BR-40), immutable (BR-41), within submission window (BR-42); rating-threshold review flag (BR-27); notifications never block the flow and safety notifications are non-opt-out (BR-98/BR-99).
- **Out of scope / deferred:** in-trip chat (Future — BR-100–103); AI safety scoring (Future — BR-136–138) — per [RuleTraceabilityMatrix.md](../../01_Business/RuleTraceabilityMatrix.md). SOS Ops *console/runbook* is [13_Operations](../../13_Operations/); this feature owns the ingest + fan-out, not the human response process.
- **Actors:** Rider, Driver, Emergency Contact (external recipient), Ops ([CustomerJourney.md](../../02_Product/CustomerJourney.md), [DriverJourney.md](../../02_Product/DriverJourney.md)).

## 3. Functional Requirements  → [FunctionalRequirements.md](../../03_Requirements/FunctionalRequirements.md)
- **FR-31** SOS control accessible at all times during an active trip (both apps) · **FR-32** offline SOS queued and sent on reconnect · **FR-33** rider shares live trip location + driver details with a contact · **FR-34** riders and drivers rate each other after completion.

## 4. Non-Functional Requirements (validation gates)  → [NonFunctionalRequirements.md](../../03_Requirements/NonFunctionalRequirements.md)
- **NFR-7** offline SOS guaranteed on reconnect; Ops acknowledgment < 60s once connectivity available · **NFR-14** SOS/trip-share usable first-time with no tutorial · **NFR-17** SOS prioritized over non-critical data under constrained bandwidth · **NFR-18** SMS fallback path for safety-critical notifications (hill-station push gaps).

## 5. Business Rules (all V1 unless noted)  → [BusinessRules.md](../../01_Business/BusinessRules.md)
- Safety: **BR-13** SOS availability (offline-queued) · **BR-14** trip audit trail (SOS logged) · **BR-97** SOS fans out simultaneously to contacts + Ops · **BR-98** notifications never block flow · **BR-99** transactional/safety notifications not opt-out.
- Ratings: **BR-40** one rating per trip per side · **BR-41** ratings immutable · **BR-42** rating submission window · **BR-27** rating-threshold review flag.

## 6. Design & Data Flow
- **Services:** safety-service (SOS ingest, fan-out orchestration, trip-share tokens, ratings). SMS/push delivery via notification-service (event-driven). See [Microservices.md](../../04_Architecture/Microservices.md) / [LLD.md](../../04_Architecture/LLD.md).
- **Sequence:** [SequenceDiagrams.md](../../04_Architecture/SequenceDiagrams.md) UC-5 (SOS under degraded connectivity).
- **Events (via outbox):** emits `SOSTriggered` (→ notification fans out to Ops + `emergency_contacts` per BR-97) and `RatingSubmitted` (→ **driver-service** maintains `driver_rating_summary` + review flag, BR-27/BR-40, schema note); reacts to `RideStarted`/`RideCompleted` to bound when SOS/share/rating are valid. Notification triggering is fully event-driven so a notification outage can never block SOS (ADR-002, [EventArchitecture.md](../../04_Architecture/EventArchitecture.md)).

## 7. API Contracts  → [CustomerAPI.md](../../06_APIs/CustomerAPI.md) · [DriverAPI.md](../../06_APIs/DriverAPI.md)
- SOS: `POST /customer/trips/{ride_id}/sos` and `POST /drivers/{id}/sos` — **202 Accepted** with ZRT-6001 semantics (queued, client keeps retrying locally); accepts a `client_triggered_at` for delayed/offline delivery (FR-32).
- Trip-share: `POST /customer/trips/{ride_id}/share` → `share_token` + `share_url` + `expires_at` (FR-33).
- Emergency contacts (read here, owned by identity-service): `GET/POST/DELETE /customer/emergency-contacts` (BR-97 fan-out targets).
- Ratings: `POST /customer/trips/{ride_id}/rating` (ZRT-2002 if ride not completed) (FR-34).
- Internal delivery table: `SOSTriggered` → notification-service ([NotificationAPI.md](../../06_APIs/NotificationAPI.md)).

## 8. Database  → [Schema.md](../../05_Database/Schema.md) · [AuditTables.md](../../05_Database/AuditTables.md)
- **Primary writer of (safety-service schema):** `sos_events` (append-only, in the trip audit trail BR-14), `trip_share_sessions` (`share_token`, `recipient_contact`, `expires_at`), `ratings` (UNIQUE(ride_id, rated_by) BR-40, append-only immutable BR-41).
- **Maintained elsewhere (by event):** `driver_rating_summary` (rolling avg + review flag BR-27) is **driver-service's**, updated by consuming this feature's `RatingSubmitted` event — safety-service does not write it.
- **Reads/consumes:** `emergency_contacts` (identity, one-to-many, by UUID) for fan-out; `rides` state (`RideStarted`/`RideCompleted`) by UUID/event to bound validity.

## 9. Constraints & Assumptions
- **Constraints:** SOS is **offline-first** — queue-and-retry on the client, guaranteed on reconnect (ADR-004, [ArchitectureDecisionRecord.md](../../04_Architecture/ArchitectureDecisionRecord.md)); SMS fallback for safety notifications cannot be disabled by preferences (NFR-18, [NotificationAPI.md](../../06_APIs/NotificationAPI.md)); `sos_events` and `ratings` append-only ([AuditTables.md](../../05_Database/AuditTables.md)); fan-out to Ops + contacts is **simultaneous**, not sequential (BR-97); no cross-service FK — trip/contact referenced by UUID + events.
- **Assumptions:** at least one emergency contact may be configured but SOS to Ops works even with zero contacts; notification-service reachable for online path but its outage must not block SOS ingest (ADR-002); trip must be in an active state for SOS/share to be meaningful (still accepted with `client_triggered_at` to tolerate clock/queue skew).

## 10. Edge Cases & Error Handling  → [ErrorScenarios.md](../../03_Requirements/ErrorScenarios.md)
- **ES-13** SOS with no connectivity → queue locally, retry continuously in background, surface a clear "sent when reconnected" state so the user is never misled into thinking it failed.
- **ES-14** trip-share link fails to load for the recipient → SMS fallback with trip details, never a blank/broken page for someone checking on a rider.
- **ES-18** extended connectivity loss mid-corridor-trip → status/location queue and batch-sync; SOS is the one path that keeps retrying continuously (supersedes normal batching).
- **Rating on a non-completed ride** → ZRT-2002; rating rejected outside the BR-42 window; a second rating from the same side is rejected by the UNIQUE constraint (BR-40).

## 11. Testing & Validation  → [TestingStrategy.md](../../11_Testing/TestingStrategy.md)
- **Unit:** rating uniqueness/immutability/window guards (BR-40/41/42); rating-threshold review flag (BR-27); trip-share token expiry.
- **Integration (real DB):** `SOSTriggered` fans out to Ops **and** all emergency contacts simultaneously (BR-97); SOS logged into the trip audit trail (BR-14); share-link → SMS fallback on failure (ES-14).
- **Safety/chaos ([SecurityTesting.md](../../11_Testing/SecurityTesting.md), [LoadTesting.md](../../11_Testing/LoadTesting.md)):** **offline SOS no-loss** — trigger offline, kill/restore connectivity, assert delivery + Ops ack < 60s (NFR-7, AC-8); notification-service down → SOS still ingested and queued (ADR-002); SMS fallback fires when push delivery unconfirmed (NFR-18).
- **BR-traceability:** each V1 BR above has ≥1 named test.

## 12. Acceptance Criteria (the "done" contract)
1. During a Started trip, the SOS control is visible and tappable on both apps **regardless of network state** (AC-7/BR-13).
2. SOS triggered offline transmits automatically on reconnect without the user re-triggering, and Ops acknowledges within 60s of receipt (AC-8/NFR-7/ES-13).
3. A single SOS fans out to Ops **and** all configured emergency contacts **simultaneously**, with trip context (location, driver/rider ID, route) (BR-97).
4. Every SOS is recorded in the trip audit trail regardless of delivery outcome (BR-14/UC-5 postcondition).
5. A rider can share a live trip; if the share link fails for the recipient, an SMS fallback with trip details is delivered instead (FR-33/ES-14).
6. Safety-critical notifications are delivered via SMS fallback when push is unconfirmed and cannot be disabled by user preferences (NFR-18/BR-99).
7. Each side can submit exactly one rating per trip, only after completion and within the window; the rating is immutable once submitted (BR-40/BR-41/BR-42, ZRT-2002 otherwise).
8. A driver whose rolling rating crosses the review threshold is flagged for review (BR-27).

## 13. Task Breakdown
> Small, independently buildable; hand over one at a time. Each traces to a section/ID.

- **T-1** safety-service skeleton + `sos_events` append-only schema in the trip audit trail (BR-14). *(§8)* — **build sub-plan: [T-1.build.md](T-1.build.md)** (T-1.1 … T-1.3).
- **T-2** `POST /customer/trips/{ride_id}/sos` + `POST /drivers/{id}/sos`: 202/ZRT-6001 semantics, accept `client_triggered_at`, idempotent on client-generated id (FR-31/FR-32). *(AC-1)* — **build sub-plan: [T-2.build.md](T-2.build.md)** (T-2.1 … T-2.4).
- **T-3** `SOSTriggered` via the transactional outbox → notification fan-out to Ops **and** all `emergency_contacts` simultaneously (BR-97/BR-98). *(AC-3)* — **build sub-plan: [T-3.build.md](T-3.build.md)** (T-3.1 … T-3.4).
- **T-4** offline-queue delivery guarantee + Ops-ack path; assert < 60s ack (NFR-7, ES-13). *(AC-2/AC-4)* — **build sub-plan: [T-4.build.md](T-4.build.md)** (T-4.1 … T-4.4).
- **T-5** `POST /customer/trips/{ride_id}/share`: `trip_share_sessions` (`share_token`/`recipient_contact`/`expires_at`) + derived `share_url`; recipient view (FR-33). *(AC-5)* — **build sub-plan: [T-5.build.md](T-5.build.md)** (T-5.1 … T-5.4).
- **T-6** trip-share SMS fallback on link/load failure (ES-14) + safety-notification non-opt-out enforcement (NFR-18/BR-99). *(AC-6)* — **build sub-plan: [T-6.build.md](T-6.build.md)** (T-6.1 … T-6.3).
- **T-7** ratings: `POST /customer/trips/{ride_id}/rating` with UNIQUE(ride_id, rated_by), completed-state + window guards, immutability (BR-40/41/42, ZRT-2002); publish `RatingSubmitted` via the outbox. *(FR-34, AC-7)* — **build sub-plan: [T-7.build.md](T-7.build.md)** (T-7.1 … T-7.5).
- **T-8** driver-service consumes `RatingSubmitted` to maintain `driver_rating_summary` rolling average + review-threshold flag (BR-27) — cross-service, not written by safety-service. *(AC-8)* — **build sub-plan: [T-8.build.md](T-8.build.md)** (T-8.1 … T-8.4).
- **T-9** bind SOS/share/rating validity to `RideStarted`/`RideCompleted` consumption; ES-18 continuous-retry vs batch-sync distinction. *(§6, §10)* — **build sub-plan: [T-9.build.md](T-9.build.md)** (T-9.1 … T-9.4).
- **T-10** tests: unit (rating guards, share expiry), integration (simultaneous fan-out, audit logging, SMS fallback), safety/chaos (offline SOS no-loss + <60s ack, notification-down resilience). *(§11)* — **build sub-plan: [T-10.build.md](T-10.build.md)** (T-10.1 … T-10.4).

## Definition of Done
Per [../README.md](../README.md): all 8 acceptance criteria pass; ES-13/14/18 behave as specified; NFR-7 offline SOS + <60s ack measured and NFR-18 SMS fallback verified; each V1 BR has a passing test; **offline-SOS no-loss safety test is green**; horizontal docs remain consistent with what shipped.
