# Architecture Review Board — Remediation Log

> Authored 2026-07-03 · Companion to the pre-development review. Input to the [BRD.md](01_Business/BRD.md) §26 sign-off.

This log records the pre-development architecture review of Zaroorat Ride and the remediation applied to close its findings. It is the one-page summary a sign-off reviewer should read before approving development.

## 1. The decision the sponsor must make first

The review was mandated against **10M users / 1M drivers / 500k concurrent rides / multi-region**. The documentation is scoped to a **Kashmir regional MVP** (~500 drivers Phase 1, single region, 99.9% uptime). These are different systems; the docs honestly describe the former. **500k concurrent rides exceeds Uber in nearly any single metro** and is almost certainly the wrong target for J&K.

**→ Before development starts, the sponsor must declare the scale target.** [CapacityModel.md](04_Architecture/CapacityModel.md) shows, with arithmetic, exactly where the regional design holds and where the hyperscale number would force a re-architecture (geo-sharding, DB sharding, time-series trace tier, multi-region). Everything below assumes the **regional MVP** target the docs describe.

## 2. Verdict

**Conditional GO for the regional-MVP scope** — the business/product/security foundation is strong; the design-level gaps found have now been closed in-doc. **NO-GO** as a hyperscale build without re-baselining scope, team, and budget.

## 3. Scores (as-scoped MVP, post-remediation)

| Dimension | Pre | Post | Note |
|---|---|---|---|
| Documentation quality | 91 | 91 | Was always excellent |
| Architecture | 80 | 86 | Location/dispatch/outbox/geography closed |
| Database | 70 | 84 | 20+ missing entities added; spatial layer modelled |
| Security | 77 | 85 | Blind index, east-west NetworkPolicy, data governance |
| API design | 76 | 82 | Location endpoint, versioning still open |
| Production readiness | 62 | 74 | Design gaps closed; still docs-only, no code |
| Scalability (regional) | 66 | 80 | Capacity model + honest triggers |
| Documentation completeness | ~80% | ~93% | Scope reconciled; 3 missing docs authored |

## 4. What was changed, by round

**Round 1 — Review.** Full-tree read; identified the scale-framing mismatch and the top gaps: no location/geospatial layer, no transactional outbox, undesigned dispatch, vehicle-as-columns, missing entities.

**Round 2 — Scope reconciliation.** Found `BusinessRules.md` (138 rules) was far ahead of Schema/API — ~10 rule categories specified but unimplemented. Built **[RuleTraceabilityMatrix.md](01_Business/RuleTraceabilityMatrix.md)**: every rule → Phase (V1/P2/Future) + artifact. Decisions: 61 already covered, **44 gaps closed**, 22 deferred to P2, 11 Future.

**Round 3 — Schema & architecture correction.**
- 3 new services: **geography-service** (zones/PostGIS/geofencing), **location-service** (Redis GEO ingest + nearest-driver), **support-service** (tickets/disputes). Service count 9 → **12**.
- New tables: `zones`, `geofenced_routes`, `driver_last_locations`, `vehicles`, `ride_offers`, `ride_cancellations`, `ride_gps_traces`, `refunds`, `payment_events`, `disputes`, `support_tickets`, `device_tokens`, `emergency_contacts`, `data_subject_requests`, `approval_requests` (maker-checker), `admin_audit_log`, `driver_rating_summary`, `driver_reliability`, `fraud_flags`, and `outbox` per publisher.
- **Transactional outbox** (fixes lost-event dual-write); **dispatch engine** design (Redis lock + `ride_offers`); **PII blind index** (fixes encryption-vs-unique-index); geospatial + partial-unique indexes; ERD updated.

**Round 4 — Security & DevOps audit.**
- **East-west NetworkPolicies** (default-deny; payments reachable only from ride-service/admin-gateway) + per-service identity tokens — makes the PCI segmentation claim true; service-mesh mTLS deferred to P2.
- **Distributed tracing** (W3C trace context through sync calls *and* the event/outbox chain).
- Fixed stale "9 services" across **16 files**.

**Round 5 — Missing documents.**
- **[DataGovernance.md](07_Security/DataGovernance.md)** — DPDP Act 2023, RBI localization, data classification, retention schedule, and the **crypto-shred** resolution of erasure-vs-immutability. Fixed the DR region to be **India-only** at its source.
- **[CapacityModel.md](04_Architecture/CapacityModel.md)** — workload math for regional vs. hyperscale, location-ingest as dominant load, bottleneck ranking, scaling triggers.

**Round 6 — Frontend, testing & new-service design.**
- LLD authored for the 3 new services; location ingest endpoint added to the API; `ZoneUpdated`/`DisputeResolved`/`DriverWentOffline` events added.
- Client state machine aligned to BR-56; **location + chaos** load scenarios; **security tests** for the new controls (NetworkPolicy, outbox, webhook idempotency, crypto-shred, maker-checker); **consumer-driven contract testing** + BR-level test traceability.

**Round 7 — Backend folder-structure review *(2026-07-04)*.** Reconciled [09_Backend/FolderStructure.md](09_Backend/FolderStructure.md) with invariants already stated elsewhere in the doc set. Closed three cross-doc inconsistencies: (a) [ServiceArchitecture.md](09_Backend/ServiceArchitecture.md) mandates internal API clients (`PricingClient`, `DriverEligibilityClient`) as the only legal cross-service path, but the standard layout had no `clients/` folder — now added; (b) [ExceptionHandling.md](09_Backend/ExceptionHandling.md)/[CodingGuidelines.md](09_Backend/CodingGuidelines.md) rely on a `request_id` and structured logging with no documented home — added `middleware/` and `core/observability.py` (Prometheus/OTel); (c) the transactional outbox had no folder home — added `events/outbox.py`. Also: split `schemas/` into `api/` + `events/`, moved `dispatch_worker` out of `services/` into `workers/`, added `enums/` (BR-56 lifecycle) and `tests/contract/`, and noted the shared code should ship as a versioned `libs/zaroorat_shared` package rather than copied per service. Propagated the Clients + Middleware components into [04_Architecture/ComponentDiagram.md](04_Architecture/ComponentDiagram.md)'s standard-service diagram. **Deliberately declined** (over-engineering for a 12-service regional MVP): a DDD tactical `domain/` layer, Hexagonal `ports`/`adapters`, and per-service `helpers/`/`utils/` folders.

## 5. Explicitly deferred (decisions, not omissions)

Coupons/promotions, driver incentives/bonuses, signal-based dynamic pricing, advanced fraud scoring, union-zone dispatch rotation, data export, analytics warehouse → **Phase 2**. Chat, Referral, AI & Automation → **Future**. All tracked in [RuleTraceabilityMatrix.md](01_Business/RuleTraceabilityMatrix.md).

## 6. Residual open items before/at Phase 1

1. **Sponsor declares the scale target** (§1) — the one true prerequisite.
2. **API versioning** (`/v1/`) not yet applied to routes — decide before first mobile release.
3. ~~**Live-tracking transport** (WebSocket vs. poll) still unresolved (finding H-4)~~ **Resolved *(2026-07-05)*:** SSE + REST polling fallback ([04_Architecture/ArchitectureDecisionRecord.md](04_Architecture/ArchitectureDecisionRecord.md) ADR-009); ~800-connection tourist peak fits the existing tier, no dedicated connection tier needed at Zaroorat scale.
4. **`diagrams/*/` hold Mermaid source but no exported images** — rendering/tooling task.
5. This is a **documentation** review — no code exists yet; production-readiness score reflects that.

## 7. Sign-off input

The design-level blockers from the review are closed. Recommended gate: sponsor confirms scope (§1), resolves items 2–3 above, then this doc set is ready to enter development. See [BRD.md](01_Business/BRD.md) §26.
