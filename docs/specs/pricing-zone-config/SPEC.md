# Feature Spec — Pricing & Zone Config (Admin)

> Status: In Review · Feature ID: FEAT-06 · Version: 0.2 · Owner: — · Last updated: 2026-07-07
>
> *Spec-review gate (2026-07-07): automated checks passed — all 8 referenced tables (`zones`, `geofenced_routes`, `zone_rate_configs`, `fixed_fare_routes`, `union_agreements`, `driver_union_attributions`, `approval_requests`, `admin_audit_log`) resolve to the correct owning services; ZRT-5001/1004/9003, ES-6/7/8/20/21, AC-2/4/12, UC-4 all resolve; cited BRs are V1 and dynamic-pricing signals correctly deferred to P2. One finding closed in v0.2: removed the invented `ZoneConfigUpdated`/`FareFloorSet`/`UnionAgreementRecorded` events — pricing and geography are **not** outbox/event-publishing services, and config-cache invalidation is a local concern per [Caching.md](../../09_Backend/Caching.md), not a domain event. Pending Product + Tech Lead approval.*

The admin-facing side of money and geography: define zones and their boundaries, configure per-zone/per-ride-type rate cards (base + distance + time), set bounded seasonal/weekend adjustments, gate fare floors behind union agreements, and configure fixed-fare tourist routes — all under maker-checker and audit. The pricing-service **reads** this config to calculate fares; this feature owns the **config** and the calculation engine that honours it. This spec **composes** the horizontal docs (see [../README.md](../README.md)); it does not restate them.

**Scope boundary with adjacent features:** the rider-facing estimate/booking that *consumes* a fare is [ride-booking](../ride-booking/SPEC.md); commission booking on the resulting `fares` amount is [payments-commission](../payments-commission/SPEC.md). This feature owns zone/rate/floor/route configuration + the fare-calculation pipeline and the union-agreement gate.

## 1. Problem Statement
Zaroorat's core promise is transparent, floor-respecting fares negotiated *with unions*, not surged on riders ([Vision.md](../../00_Project_Overview/Vision.md), [PricingModel.md](../../01_Business/PricingModel.md)) — which means a fare floor may only exist where a union agreement authorizes it ([BusinessRules.md](../../01_Business/BusinessRules.md) BR-9), and no adjustment may exceed its configured bound. Getting this wrong is not a bug, it is a broken commercial and regulatory commitment. Without admin-configured, versioned, maker-checked zone/rate/floor config and a calculation engine that provably honours the floor and bound, the platform cannot price a single ride correctly. If we don't solve it, every fare is a compliance and trust risk.

## 2. Goals & Scope
- **Primary goal:** an admin defines a zone and its rate card, optionally sets a fare floor **only** where a union agreement is on file, sets bounded seasonal/weekend adjustments, and the pricing engine returns a fare < 500ms that never breaches the floor or the bound — with every change audited and high-impact changes maker-checked.
- **In scope (V1):** zone boundaries admin-configured and versioned (BR-75); per-zone/ride-type rate config (FR-16); fare-floor enforcement gated by union agreement (BR-2/BR-9); bounded seasonal/weekend adjustment rejected at entry if over bound (BR-4/ES-8); no post-confirm repricing (BR-3, enforced via immutable `fares`); union/partner profile + agreement management (FR-28/FR-29/FR-30); driver-union attribution (FR-29); admin action audit (BR-120) + RBAC (BR-121) + maker-checker on high-impact changes (BR-122). Fixed-fare tourist routes are **V1-built, Phase-3-launched** (BR-5/BR-76).
- **Out of scope / deferred:** signal-based dynamic pricing (P2 — BR-90–93; V1 keeps only seasonal + weekend); coupons/promotions (P2 — BR-24/25/50); union-zone dispatch rotation (P2 — BR-21) — per [RuleTraceabilityMatrix.md](../../01_Business/RuleTraceabilityMatrix.md).
- **Actors:** Admin (Pricing Admin, Super Admin), Business Development, Admin (Finance for agreements) ([AdminJourney.md](../../02_Product/AdminJourney.md)).

## 3. Functional Requirements  → [FunctionalRequirements.md](../../03_Requirements/FunctionalRequirements.md)
- **FR-16** fare = base + distance rate + time rate per ride type and zone · **FR-17** enforce zone fare floor, never return below it · **FR-18** apply seasonal/weekend adjustment only within admin-configured bounds · **FR-19** no fare change after confirmation.
- **FR-28** create union/partner profile with territory + commission-split terms · **FR-29** attribute drivers to a union, reflected in payout routing · **FR-30** block a zone fare floor unless a signed/pilot union agreement is on file. **FR-8** *(Phase 2/3)* fixed-fare tourist routes.

## 4. Non-Functional Requirements (validation gates)  → [NonFunctionalRequirements.md](../../03_Requirements/NonFunctionalRequirements.md)
- **NFR-4** fare calculation (zone/floor/seasonal) < 500ms server-side · **NFR-9** arbitrary zones + union agreements without schema changes · **NFR-12** all pricing-config admin actions in the immutable audit trail · **NFR-19** pricing-service independently deployable (fast iteration on config) · **NFR-20** all fare/commission logic tested before any pricing deploy.

## 5. Business Rules (all V1 unless noted)  → [BusinessRules.md](../../01_Business/BusinessRules.md)
- Pricing: **BR-1** upfront display (fare exists before confirm) · **BR-2** fare-floor enforcement · **BR-3** no post-confirm repricing (immutable `fares`) · **BR-4** bounded seasonal/weekend · **BR-5** fixed-fare routes (P3 launch).
- Union/zone: **BR-9** union agreement gates fare floor (ADR-006) · **BR-75** zone boundaries admin-configured/versioned · **BR-72/BR-73** supported/bounded service area · **BR-76** tourist routes geofenced (P3).
- Admin governance: **BR-120** sensitive admin actions logged · **BR-121** role-based admin access · **BR-122** maker-checker (two-person) for high-impact changes.
- **Deferred (do not build):** BR-90–93 signal-based dynamic pricing → P2 (BR-94 already satisfied by BR-3).

## 6. Design & Data Flow
- **Services:** pricing-service (rate config + fare calculation), geography-service (zones with PostGIS boundary, versioned; geofenced routes), partner-service (union profiles + agreements + attributions), admin-gateway (RBAC + maker-checker approval routing). See [Microservices.md](../../04_Architecture/Microservices.md) / [LLD.md](../../04_Architecture/LLD.md).
- **Sequence:** [SequenceDiagrams.md](../../04_Architecture/SequenceDiagrams.md) UC-4 (union zone fare-floor configuration).
- **Caching:** rate/zone config is cached for the < 500ms fare path ([Caching.md](../../09_Backend/Caching.md), NFR-4); a config write **invalidates the cache directly** (write-through / short-TTL / Redis invalidation per [Caching.md](../../09_Backend/Caching.md)) — this is a local concern, not a published domain event.
- **No domain events (V1):** pricing-service and geography-service are **not** event-publishing/outbox services (per the [traceability matrix](../../01_Business/RuleTraceabilityMatrix.md) outbox owners: ride, payments, driver, partner, safety). The fare-floor unlock is a **synchronous** check reading `union_agreements`; no consumer needs a `ZoneConfigUpdated`/`FareFloorSet` event in V1. Audit is via `admin_audit_log` (write), not an event. (Add to [EventArchitecture.md](../../04_Architecture/EventArchitecture.md) first if a future consumer needs one.)

## 7. API Contracts  → [AdminAPI.md](../../06_APIs/AdminAPI.md)
- Zone/pricing: `GET /admin/zones/{id}/config` · `PUT /admin/zones/{id}/config` (seasonal/weekend max pct — ZRT-1004 if a computed adjustment would exceed bound) · `PUT /admin/zones/{id}/fare-floor` (**ZRT-5001** if no signed/pilot agreement, BR-9/AC-12) · `PUT /admin/zones/{id}/fixed-fare-routes` (BR-5, P3).
- Union/partner: `POST /admin/unions` · `POST /admin/unions/{id}/agreements` (the endpoint that unlocks fare-floor, ADR-006) · `GET /admin/unions/{id}/drivers`.
- All RBAC-gated (ZRT-9003 on role mismatch); high-impact changes routed through maker-checker approval (BR-122).
- Consumed internally by ride-booking's `POST /rides/estimate` (fare) — not exposed here.

## 8. Database  → [Schema.md](../../05_Database/Schema.md) · [IndexStrategy.md](../../05_Database/IndexStrategy.md)
- **Primary writer of:** pricing-service `zone_rate_configs` (base/distance/time, `fare_floor`, `*_adjustment_max_pct` BR-2/BR-4), `fixed_fare_routes` (BR-5); geography-service `zones` (PostGIS `boundary`, **versioned** BR-75, point-in-polygon BR-72/73), `geofenced_routes` (BR-76); partner-service `union_agreements` (`fare_floor_authorized`, `commission_rate` BR-9/BR-10, ADR-006), `driver_union_attributions` (FR-29); admin `approval_requests` (maker-checker BR-122), `admin_audit_log` (BR-120).
- Spatial index (GiST) on `zones.boundary` for point-in-polygon; config lookups indexed by (zone_id, ride_type).

## 9. Constraints & Assumptions
- **Constraints:** fare floor **cannot** be set without an on-file signed/pilot agreement — hard gate, no emergency override without a logged exception (BR-9/ES-20, ADR-006); adjustment over bound is rejected **at admin-entry time**, not silently capped at calc time (ES-8) so admins never believe a wrong value is live; `fares` is immutable once attached to a ride (BR-3, DB trigger — enforced in ride/payments, honoured here by never repricing); zones are versioned, not edited-in-place (BR-75); maker-checker two-person approval on high-impact config (BR-122); all admin actions RBAC-gated + audited (BR-120/BR-121, NFR-12); `numeric` money; no dynamic-pricing signals in V1.
- **Assumptions:** Business Development records the agreement before an admin opens fare-floor config (UC-4 precondition); Redis available for config cache (NFR-4); PostGIS available for zone geometry.

## 10. Edge Cases & Error Handling  → [ErrorScenarios.md](../../03_Requirements/ErrorScenarios.md)
- **ES-8** seasonal/weekend adjustment configured above its bound → reject at entry (ZRT-1004), not cap at calc time.
- **ES-20** admin sets a fare floor for a zone with no agreement on file → block (ZRT-5001/BR-9/AC-12); no unlogged override.
- **ES-21** union agreement expires or is terminated → the dependent fare floor and driver attributions must be surfaced for explicit review, not left silently stale.
- **ES-7** calculated fare below configured floor → return the floor value, not the raw calc (BR-2/AC-2) — the calculation-side contract this feature must satisfy.
- **ES-6** pricing engine can't return a fare (missing zone config) → the consuming booking flow blocks confirmation (ZRT-1001); config gaps must be visible to admins.

## 11. Testing & Validation  → [TestingStrategy.md](../../11_Testing/TestingStrategy.md)
- **Unit:** fare pipeline base+distance+time (FR-16); floor clamp (BR-2/ES-7); adjustment bound rejection at entry (BR-4/ES-8); point-in-polygon zone resolution (BR-72/73).
- **Integration (real DB):** fare-floor `PUT` blocked without agreement, unblocked once `POST .../agreements` records one (UC-4/AC-12/ZRT-5001); zone versioning creates a new version rather than mutating; agreement expiry surfaces dependent floors for review (ES-21).
- **Governance/security ([SecurityTesting.md](../../11_Testing/SecurityTesting.md)):** RBAC — only Pricing Admin can edit rate config, only the right role sets floors (ZRT-9003); **maker-checker** — a high-impact change requires a second approver before it takes effect (BR-122); every config change lands in `admin_audit_log` (BR-120/NFR-12).
- **Performance ([PerformanceTesting.md](../../11_Testing/PerformanceTesting.md)):** fare calc < 500ms with config cache warm (NFR-4).
- **BR-traceability:** each V1 BR above has ≥1 named test.

## 12. Acceptance Criteria (the "done" contract)
1. A pricing admin configures base/distance/time rates per zone and ride type, and the engine returns a fare using exactly that formula (FR-16).
2. When the raw calculation is below the configured floor, the engine returns the floor, never the lower value (AC-2/BR-2/ES-7).
3. An admin **cannot** set a fare floor for a zone with no signed/pilot union agreement on file; the action is blocked with ZRT-5001 and directs them to record the agreement first (AC-12/BR-9/ES-20).
4. Recording a union agreement with `fare_floor_authorized` unlocks fare-floor configuration for that zone (UC-4/ADR-006).
5. A seasonal/weekend adjustment above its configured bound is rejected at entry (ZRT-1004), not silently capped later (AC-4/BR-4/ES-8).
6. Zone boundaries are versioned — an edit creates a new version, and point-in-polygon resolution uses the active version (BR-75/BR-72/BR-73).
7. Every pricing/zone/agreement change is written to the immutable admin audit log, and high-impact changes require a second approver before taking effect (BR-120/BR-122/NFR-12).
8. Fare calculation returns in < 500ms with config cache warm (NFR-4).
9. When an agreement expires, the fare floors and attributions that depend on it are surfaced for explicit review rather than left stale (ES-21).

## 13. Task Breakdown
> Small, independently buildable; hand over one at a time. Each traces to a section/ID.

- **T-1** geography-service `zones` with PostGIS `boundary`, **versioned**, + point-in-polygon resolve (BR-75/BR-72/BR-73). *(§8)* — **build sub-plan: [T-1.build.md](T-1.build.md)** (T-1.1 … T-1.4).
- **T-2** pricing-service `zone_rate_configs` + `PUT/GET /admin/zones/{id}/config` (base/distance/time, adjustment max pct). *(FR-16, AC-1)* — **build sub-plan: [T-2.build.md](T-2.build.md)** (T-2.1 … T-2.3).
- **T-3** fare-calculation pipeline: base+distance+time → floor clamp → bounded seasonal/weekend, < 500ms with config cache (FR-16/17/18, NFR-4). *(AC-1/AC-2/AC-8)* — **build sub-plan: [T-3.build.md](T-3.build.md)** (T-3.1 … T-3.4).
- **T-4** adjustment-bound rejection at admin-entry (ZRT-1004/ES-8) — reject, don't cap. *(AC-5)* — **build sub-plan: [T-4.build.md](T-4.build.md)** (T-4.1 … T-4.2).
- **T-5** partner-service `union_agreements` + `POST /admin/unions` and `POST /admin/unions/{id}/agreements` (ADR-006). *(FR-28)* — **build sub-plan: [T-5.build.md](T-5.build.md)** (T-5.1 … T-5.3).
- **T-6** fare-floor gate: `PUT /admin/zones/{id}/fare-floor` blocked without agreement (ZRT-5001/BR-9), unlocked once recorded. *(FR-30, AC-3/AC-4)* — **build sub-plan: [T-6.build.md](T-6.build.md)** (T-6.1 … T-6.3).
- **T-7** `driver_union_attributions` (FR-29) + `GET /admin/unions/{id}/drivers`; agreement-expiry review surfacing (ES-21). *(AC-9)* — **build sub-plan: [T-7.build.md](T-7.build.md)** (T-7.1 … T-7.4).
- **T-8** admin governance: RBAC gating (BR-121/ZRT-9003), `admin_audit_log` on every change (BR-120/NFR-12), `approval_requests` maker-checker on high-impact changes (BR-122). *(AC-7)* — **build sub-plan: [T-8.build.md](T-8.build.md)** (T-8.1 … T-8.4).
- **T-9** `fixed_fare_routes` + `geofenced_routes` + `PUT /admin/zones/{id}/fixed-fare-routes` (BR-5/BR-76, built V1, Phase-3-gated). *(FR-8)* — **build sub-plan: [T-9.build.md](T-9.build.md)** (T-9.1 … T-9.4).
- **T-10** config-cache invalidation on config write (write-through / short-TTL / Redis invalidation per [Caching.md](../../09_Backend/Caching.md)) — local, not a domain event. *(§6, NFR-4)* — **build sub-plan: [T-10.build.md](T-10.build.md)** (T-10.1 … T-10.3).
- **T-11** tests: unit (fare pipeline, floor, bound, point-in-polygon), integration (floor-gate unlock, versioning, expiry surfacing), governance (RBAC, maker-checker, audit), performance (<500ms). *(§11)* — **build sub-plan: [T-11.build.md](T-11.build.md)** (T-11.1 … T-11.5).

## Definition of Done
Per [../README.md](../README.md): all 9 acceptance criteria pass; ES-6/7/8/20/21 behave as specified; NFR-4 measured within budget and NFR-12 audit + NFR-20 test-before-deploy satisfied; each V1 BR has a passing test; maker-checker and floor-gate tests green; horizontal docs remain consistent with what shipped.
