# Build Roadmap — task → branch map

> Status: Authored 2026-07-07 · Companion to [CONTRIBUTING.md](../CONTRIBUTING.md) and [specs/README.md](README.md)

One row per build task. Each task = one branch = one PR into `main` (see [CONTRIBUTING.md](../CONTRIBUTING.md)).
Task detail lives in each feature's `T-*.build.md`. **Branch = `feat/<feature>-t<NN>-<slug>`.**

**Recommended build order** (dependencies): `auth-onboarding` → `driver-verification` → `pricing-zone-config` → `ride-booking` → `payments-commission` → `trust-safety`.
(auth unblocks everyone; a ride needs a verified driver + a priced zone; payment follows a completed ride; safety rides on the trip.)

## Ride booking (request → dispatch → trip → close)

Spec: [ride-booking/SPEC.md](ride-booking/SPEC.md) · Module: `app/modules/` (see roadmap notes)

| Task | Branch | Summary |
|---|---|---|
| [T-1](ride-booking/T-1.build.md) | `feat/ride-booking-t01-ride-service-skeleton` | ride-service skeleton: `rides` + `ride_state_transitions` schema, migrations, repository (BR-56 enum). |
| [T-2](ride-booking/T-2.build.md) | `feat/ride-booking-t02-br-56-state` | BR-56 state machine with transition guards + `ride_state_transitions` audit writes (BR-57). |
| [T-3](ride-booking/T-3.build.md) | `feat/ride-booking-t03-call-geography-resolve` | `POST /rides/estimate`: call geography resolve-zone → pricing estimate; enforce "fare before confirm" contract (FR-6/BR-1, ES-6). |
| [T-4](ride-booking/T-4.build.md) | `feat/ride-booking-t04-create-with-idempotency` | `POST /rides` create with Idempotency-Key store + partial-unique active-ride index (BR-60). |
| [T-5](ride-booking/T-5.build.md) | `feat/ride-booking-t05-location-service-redis` | location-service `GET /internal/drivers/nearest` (Redis GEO) + PostGIS fallback (BR-19, NFR-6). |
| [T-6](ride-booking/T-6.build.md) | `feat/ride-booking-t06-dispatch-worker-redis` | dispatch worker: `ride_offers` + Redis `SET NX` lock + conditional accept; timeout/re-dispatch job (BR-16/20). |
| [T-7](ride-booking/T-7.build.md) | `feat/ride-booking-t07-driver-status-endpoints` | driver status endpoints (accept/reject/PATCH status) wired to the state machine; one-active-ride/driver index (BR-62). |
| [T-8](ride-booking/T-8.build.md) | `feat/ride-booking-t08-location-ingest-fr` | `GET /rides/{id}` + `GET /rides/{id}/tracking`; location ingest `POST /drivers/{id}/location` (FR-14/NFR-2). |
| [T-9](ride-booking/T-9.build.md) | `feat/ride-booking-t09-cancellation-fee-logic` | cancellation: `POST /rides/{id}/cancel` + `ride_cancellations` fee logic (BR-83–89). |
| [T-10](ride-booking/T-10.build.md) | `feat/ride-booking-t10-capture-lifecycle-events` | `ride_gps_traces` capture + `RideCompleted`/lifecycle events via the transactional outbox + relay (§6, FR-15). |
| [T-11](ride-booking/T-11.build.md) | `feat/ride-booking-t11-tests-unit-state` | tests: unit (state machine, fare, cancel), integration (UC-1, idempotency, index enforcement), contract, chaos (Redis/relay kill). |
| [T-12](ride-booking/T-12.build.md) | `feat/ride-booking-t12-wire-nfr-instrumentation` | wire NFR instrumentation (booking p95, fare p95, match time) to dashboards ([Monitoring.md](../../12_Deployment/Monitoring.md)). |

## Auth & onboarding (OTP, tokens, RBAC)

Spec: [auth-onboarding/SPEC.md](auth-onboarding/SPEC.md) · Module: `app/modules/` (see roadmap notes)

| Task | Branch | Summary |
|---|---|---|
| [T-1](auth-onboarding/T-1.build.md) | `feat/auth-onboarding-t01-identity-service-skeleton` | identity-service skeleton: `users` schema with encrypted PII + blind index, `phone_number` unique constraint (BR-111/BR-115). |
| [T-2](auth-onboarding/T-2.build.md) | `feat/auth-onboarding-t02-generate-store-otp` | `otp_requests` + `POST /auth/otp/request`: generate/store OTP, `expires_at`, gateway SMS send, per-phone rate-limit hook (BR-77/79, NFR-18). |
| [T-3](auth-onboarding/T-3.build.md) | `feat/auth-onboarding-t03-attempt-count-guard` | `POST /auth/otp/verify`: attempt-count guard + max-attempts (BR-78, ZRT-7001/7003); issue access token (RS256) + refresh token on success. |
| [T-4](auth-onboarding/T-4.build.md) | `feat/auth-onboarding-t04-refresh-rotation-reuse` | refresh rotation + reuse detection: `POST /auth/token/refresh`, `POST /auth/logout`, token-family revoke (BR-82, ZRT-7002). |
| [T-5](auth-onboarding/T-5.build.md) | `feat/auth-onboarding-t05-role-claim-rbac` | role claim + RBAC integration: embed role/sub-role in JWT; verify downstream 403 path (FR-3, ZRT-9003). |
| [T-6](auth-onboarding/T-6.build.md) | `feat/auth-onboarding-t06-with-capture-fingerprint` | `sessions` with `device_fingerprint` capture (fingerprint only; `fraud_flags` scoring is P2, owner TBD) + concurrent-session cap/oldest-evict (BR-44 capture, BR-108). |
| [T-7](auth-onboarding/T-7.build.md) | `feat/auth-onboarding-t07-account-lockout-lockout` | account lockout: `failed_login_count`/`locked_until` + lockout enforcement in verify (BR-110). |
| [T-8](auth-onboarding/T-8.build.md) | `feat/auth-onboarding-t08-account-lifecycle-reactivation` | account lifecycle: `account_status_changes` reactivation-re-verification (BR-113) + `data_subject_requests` deletion intake with legal-hold handling and crypto-shred (BR-112/114). |
| [T-9](auth-onboarding/T-9.build.md) | `feat/auth-onboarding-t09-pii-masking-by` | PII masking by default in API responses and admin views (BR-115) — phone/PII returned masked unless the caller's role explicitly authorizes full access. |
| [T-10](auth-onboarding/T-10.build.md) | `feat/auth-onboarding-t10-tests-unit-otp` | tests: unit (OTP/lockout/eviction), integration (uniqueness, refresh reuse, role claim), security (brute-force, JWT tamper, encryption-at-rest, crypto-shred). |

## Payments & commission (capture, ledger, payouts)

Spec: [payments-commission/SPEC.md](payments-commission/SPEC.md) · Module: `app/modules/` (see roadmap notes)

| Task | Branch | Summary |
|---|---|---|
| [T-1](payments-commission/T-1.build.md) | `feat/payments-commission-t01-payments-service-skeleton` | payments-service skeleton: `payments` schema + `RideCompleted` consumer that opens a payment record keyed by `ride_id` (idempotent). |
| [T-2](payments-commission/T-2.build.md) | `feat/payments-commission-t02-br-6-and` | `POST /payments/{ride_id}/cash/confirm` (BR-6) and the UPI pair `initiate`/`confirm` with cash fallback on ZRT-3002 (ES-9). (FR-20/FR-21) |
| [T-3](payments-commission/T-3.build.md) | `feat/payments-commission-t03-with-idempotency-dedupe` | `POST /payments/webhooks/upi-gateway` with `payment_events.gateway_event_id` idempotency dedupe + `signature_verified` gate + monotonic `payments.status` guard (`failed→captured` allowed, `captured→pending` rejected) — prevents double-capture. |
| [T-4](payments-commission/T-4.build.md) | `feat/payments-commission-t04-commission-engine-on` | commission engine: on `RideCompleted`, write exactly one append-only `commission_ledger_entries` row at the agreement-snapshot rate, idempotent per `ride_id` (BR-7/BR-10/BR-51). |
| [T-5](payments-commission/T-5.build.md) | `feat/payments-commission-t05-tracking-and-br` | `cash_receivables` tracking + `GET /wallet/drivers/{id}/receivables` and `GET .../ledger` (BR-8). |
| [T-6](payments-commission/T-6.build.md) | `feat/payments-commission-t06-payout-run-netting` | payout run: `POST /wallet/payouts/run` netting receivables, balance-cap forced settlement (BR-48), `flagged_for_review` on ZRT-3001, union routing hold on ES-12 (BR-10/BR-22/BR-23). |
| [T-7](payments-commission/T-7.build.md) | `feat/payments-commission-t07-refunds-table-refund` | refunds: `refunds` table + refund allowed only when `disputes.status='resolved'` (BR-31), to the original method (BR-49), recorded as a new `adjustment` ledger row with the `adjustment_ledger_entry_id`/`refund_id` audit link. |
| [T-8](payments-commission/T-8.build.md) | `feat/payments-commission-t08-emit-via-the` | emit `PaymentCaptured`/`PaymentFailed`/`PayoutProcessed` via the transactional outbox; `PaymentFailed` → notification (BR-96). |
| [T-9](payments-commission/T-9.build.md) | `feat/payments-commission-t09-driver-facing-finance` | driver-facing `GET /drivers/{id}/earnings` + `/payouts` + `POST .../payment-method`; Finance `GET /wallet/reconciliation-report`. |
| [T-10](payments-commission/T-10.build.md) | `feat/payments-commission-t10-tests-unit-commission` | tests: unit (commission/netting/cap/refund), integration (one-entry-per-trip, cash==UPI, payout netting), money-controls (webhook idempotency, outbox no-loss, no double-capture). |

## Driver verification (docs, vehicles, activation gate)

Spec: [driver-verification/SPEC.md](driver-verification/SPEC.md) · Module: `app/modules/` (see roadmap notes)

| Task | Branch | Summary |
|---|---|---|
| [T-1](driver-verification/T-1.build.md) | `feat/driver-verification-t01-driver-service-skeleton` | driver-service skeleton: `driver_accounts` + `POST /drivers/register` with `status=pending` and optional `referring_union_id` (FR-29). |
| [T-2](driver-verification/T-2.build.md) | `feat/driver-verification-t02-multipart-encrypted-s3` | `POST /drivers/{id}/documents` (multipart) → encrypted S3/MinIO store + `driver_documents` with `expiry_date` capture (FR-25/BR-116). |
| [T-3](driver-verification/T-3.build.md) | `feat/driver-verification-t03-as-first-class` | `vehicles` as first-class entity: `verification_status`, `insurance_expiry`, `registration_expiry`, `ride_type`, `active_session_id` (BR-67–BR-71). |
| [T-4](driver-verification/T-4.build.md) | `feat/driver-verification-t04-admin-verification-queue` | admin verification queue: `GET /admin/drivers/verification-queue` + `PATCH .../verification` approve/reject with reason, RBAC Verification Reviewer, audit log (FR-27/BR-28/NFR-12, ZRT-4002). |
| [T-5](driver-verification/T-5.build.md) | `feat/driver-verification-t05-activation-gate-rejects` | activation gate: `PATCH /drivers/{id}/availability` rejects unless approved + good standing (BR-11/BR-66, ZRT-4001). |
| [T-6](driver-verification/T-6.build.md) | `feat/driver-verification-t06-expiry-sweep-job` | expiry sweep job: on lapsed insurance/RC, flip the driver's eligibility state so the synchronous dispatch eligibility check excludes them (BR-67/BR-68) — no `DriverWentOffline` emission (that is location-service's missed-ping event). |
| [T-7](driver-verification/T-7.build.md) | `feat/driver-verification-t07-vehicle-session-uniqueness` | vehicle-session uniqueness (BR-70) + category-match exposure for dispatch eligibility (BR-69). |
| [T-8](driver-verification/T-8.build.md) | `feat/driver-verification-t08-post-activation-deactivation` | post-activation deactivation path (ES-15) + `account_status_changes` suspension/reactivation-re-verification (BR-28/BR-113). |
| [T-9](driver-verification/T-9.build.md) | `feat/driver-verification-t09-emit-via-the` | emit `DriverVerified` via the transactional outbox → notification "you can go online" (BR-11). |
| [T-10](driver-verification/T-10.build.md) | `feat/driver-verification-t10-tests-unit-activation` | tests: unit (activation gate, expiry, category), integration (queue→approve→online, reject loop, expiry sweep, session uniqueness), security (doc encryption, RBAC, immediate deactivation). |

## Trust & safety (SOS, trip-share, ratings)

Spec: [trust-safety/SPEC.md](trust-safety/SPEC.md) · Module: `app/modules/` (see roadmap notes)

| Task | Branch | Summary |
|---|---|---|
| [T-1](trust-safety/T-1.build.md) | `feat/trust-safety-t01-safety-service-skeleton` | safety-service skeleton + `sos_events` append-only schema in the trip audit trail (BR-14). |
| [T-2](trust-safety/T-2.build.md) | `feat/trust-safety-t02-202-zrt-6001` | `POST /customer/trips/{ride_id}/sos` + `POST /drivers/{id}/sos`: 202/ZRT-6001 semantics, accept `client_triggered_at`, idempotent on client-generated id (FR-31/FR-32). |
| [T-3](trust-safety/T-3.build.md) | `feat/trust-safety-t03-via-the-transactional` | `SOSTriggered` via the transactional outbox → notification fan-out to Ops  |
| [T-4](trust-safety/T-4.build.md) | `feat/trust-safety-t04-offline-queue-delivery` | offline-queue delivery guarantee + Ops-ack path; assert < 60s ack (NFR-7, ES-13). |
| [T-5](trust-safety/T-5.build.md) | `feat/trust-safety-t05-derived-recipient-view` | `POST /customer/trips/{ride_id}/share`: `trip_share_sessions` (`share_token`/`recipient_contact`/`expires_at`) + derived `share_url`; recipient view (FR-33). |
| [T-6](trust-safety/T-6.build.md) | `feat/trust-safety-t06-trip-share-sms` | trip-share SMS fallback on link/load failure (ES-14) + safety-notification non-opt-out enforcement (NFR-18/BR-99). |
| [T-7](trust-safety/T-7.build.md) | `feat/trust-safety-t07-ratings-with-unique` | ratings: `POST /customer/trips/{ride_id}/rating` with UNIQUE(ride_id, rated_by), completed-state + window guards, immutability (BR-40/41/42, ZRT-2002); publish `RatingSubmitted` via the outbox. |
| [T-8](trust-safety/T-8.build.md) | `feat/trust-safety-t08-driver-service-consumes` | driver-service consumes `RatingSubmitted` to maintain `driver_rating_summary` rolling average + review-threshold flag (BR-27) — cross-service, not written by safety-service. |
| [T-9](trust-safety/T-9.build.md) | `feat/trust-safety-t09-bind-sos-share` | bind SOS/share/rating validity to `RideStarted`/`RideCompleted` consumption; ES-18 continuous-retry vs batch-sync distinction. |
| [T-10](trust-safety/T-10.build.md) | `feat/trust-safety-t10-tests-unit-rating` | tests: unit (rating guards, share expiry), integration (simultaneous fan-out, audit logging, SMS fallback), safety/chaos (offline SOS no-loss + <60s ack, notification-down resilience). |

## Pricing & zone config (admin)

Spec: [pricing-zone-config/SPEC.md](pricing-zone-config/SPEC.md) · Module: `app/modules/` (see roadmap notes)

| Task | Branch | Summary |
|---|---|---|
| [T-1](pricing-zone-config/T-1.build.md) | `feat/pricing-zone-config-t01-geography-service-with` | geography-service `zones` with PostGIS `boundary`,  |
| [T-2](pricing-zone-config/T-2.build.md) | `feat/pricing-zone-config-t02-pricing-service-base` | pricing-service `zone_rate_configs` + `PUT/GET /admin/zones/{id}/config` (base/distance/time, adjustment max pct). |
| [T-3](pricing-zone-config/T-3.build.md) | `feat/pricing-zone-config-t03-fare-calculation-pipeline` | fare-calculation pipeline: base+distance+time → floor clamp → bounded seasonal/weekend, < 500ms with config cache (FR-16/17/18, NFR-4). |
| [T-4](pricing-zone-config/T-4.build.md) | `feat/pricing-zone-config-t04-adjustment-bound-rejection` | adjustment-bound rejection at admin-entry (ZRT-1004/ES-8) — reject, don't cap. |
| [T-5](pricing-zone-config/T-5.build.md) | `feat/pricing-zone-config-t05-partner-service-and` | partner-service `union_agreements` + `POST /admin/unions` and `POST /admin/unions/{id}/agreements` (ADR-006). |
| [T-6](pricing-zone-config/T-6.build.md) | `feat/pricing-zone-config-t06-fare-floor-gate` | fare-floor gate: `PUT /admin/zones/{id}/fare-floor` blocked without agreement (ZRT-5001/BR-9), unlocked once recorded. |
| [T-7](pricing-zone-config/T-7.build.md) | `feat/pricing-zone-config-t07-fr-29-agreement` | `driver_union_attributions` (FR-29) + `GET /admin/unions/{id}/drivers`; agreement-expiry review surfacing (ES-21). |
| [T-8](pricing-zone-config/T-8.build.md) | `feat/pricing-zone-config-t08-admin-governance-rbac` | admin governance: RBAC gating (BR-121/ZRT-9003), `admin_audit_log` on every change (BR-120/NFR-12), `approval_requests` maker-checker on high-impact changes (BR-122). |
| [T-9](pricing-zone-config/T-9.build.md) | `feat/pricing-zone-config-t09-br-5-br` | `fixed_fare_routes` + `geofenced_routes` + `PUT /admin/zones/{id}/fixed-fare-routes` (BR-5/BR-76, built V1, Phase-3-gated). |
| [T-10](pricing-zone-config/T-10.build.md) | `feat/pricing-zone-config-t10-config-cache-invalidation` | config-cache invalidation on config write (write-through / short-TTL / Redis invalidation per [Caching.md](../../09_Backend/Caching.md)) — local, not a domain event. |
| [T-11](pricing-zone-config/T-11.build.md) | `feat/pricing-zone-config-t11-tests-unit-fare` | tests: unit (fare pipeline, floor, bound, point-in-polygon), integration (floor-gate unlock, versioning, expiry surfacing), governance (RBAC, maker-checker, audit), performance (<500ms). |

