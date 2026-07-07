# Feature Spec — Payments & Commission

> Status: In Review · Feature ID: FEAT-03 · Version: 0.2 · Owner: — · Last updated: 2026-07-07
>
> *Spec-review gate (2026-07-07): automated checks passed — every referenced BR/table/event/ZRT/ES/AC/UC resolves; all cited BRs are V1 in [RuleTraceabilityMatrix.md](../../01_Business/RuleTraceabilityMatrix.md); deferred items (coupons/incentives/promo-abuse) correctly excluded. Four findings closed in v0.2: (1) commission now triggers on `RideCompleted` not `PaymentCaptured` per [EventArchitecture.md](../../04_Architecture/EventArchitecture.md); (2) webhook idempotency mechanism named precisely; (3) refund precondition `disputes.status='resolved'` + audit link added; (4) corrected outbox citation. Pending Product + Tech Lead approval to advance to Approved.*

Capture payment for a completed ride (cash or UPI), compute Zaroorat's commission on **every** trip regardless of method, track cash-collected commission as a driver receivable, and settle it in a periodic payout run. This is the **highest correctness-stakes feature** — a lost `RideCompleted` event or a double-captured payment is worse than any feature delay. This spec **composes** the horizontal docs (see [../README.md](../README.md)); it does not restate them.

**Scope boundary with adjacent features:** ride lifecycle and the `RideCompleted` handoff belong to [ride-booking](../ride-booking/SPEC.md) — this feature *consumes* that event. Fare *calculation* and fare-floor config belong to [pricing-zone-config](../pricing-zone-config/SPEC.md); this feature takes the immutable `fares` amount as given. Union agreement terms come from [pricing-zone-config](../pricing-zone-config/SPEC.md) but the commission *rate snapshot* is written here.

## 1. Problem Statement
Zaroorat earns only if commission is captured correctly on every completed trip — but most trips in this market are **cash**, so commission is a *receivable owed by the driver*, not money the platform holds ([CommissionModel.md](../../01_Business/CommissionModel.md)). Without an append-only ledger, idempotent payment events, and a reconciling payout run, cash commission silently leaks, drivers dispute balances, and Finance cannot close the books. If we don't solve it, the business has revenue on paper it never collects.

## 2. Goals & Scope
- **Primary goal:** every completed trip results in exactly one commission ledger entry at the agreement-snapshot rate, cash commission is tracked as a receivable and netted at payout, and no payment is captured twice.
- **In scope (V1):** cash confirmation (BR-6); UPI initiate/confirm + gateway webhook; commission on every trip regardless of method (BR-7); cash receivable tracking + payout-run reconciliation (BR-8); union payout routing (BR-10/BR-24-cadence); refunds to original method on resolved dispute (BR-31/BR-49); append-only immutable ledger (BR-51); payout balance cap forced-settlement (BR-48); no unbounded negative balance (BR-22).
- **Out of scope / deferred:** coupons/promotions at fare time (P2 — BR-50/BR-24/BR-25); driver incentives/bonuses (P2 — BR-26/BR-35–39); promo-abuse rate-limit (P2 — BR-30); rider-facing prepaid wallet (non-goal, [ProjectScope.md](../../00_Project_Overview/ProjectScope.md)) — per [RuleTraceabilityMatrix.md](../../01_Business/RuleTraceabilityMatrix.md).
- **Actors:** Driver, Rider, Admin (Finance), System (payout job) ([DriverJourney.md](../../02_Product/DriverJourney.md), [AdminJourney.md](../../02_Product/AdminJourney.md)).

## 3. Functional Requirements  → [FunctionalRequirements.md](../../03_Requirements/FunctionalRequirements.md)
- **FR-20** cash payment confirmation (permanent method) · **FR-21** UPI payment · **FR-22** commission on every completed trip regardless of method · **FR-23** cash-commission receivable tracked and reconciled against payout · **FR-24** periodic payout run with union routing.

## 4. Non-Functional Requirements (validation gates)  → [NonFunctionalRequirements.md](../../03_Requirements/NonFunctionalRequirements.md)
- **NFR-12** every money-affecting admin action (payouts, dispute resolution) in an immutable audit trail · **NFR-20** all fare/commission logic covered by automated tests before any pricing-related deploy · **NFR-22** payment handling complies with applicable Indian payment/data-protection regulation ([PCI.md](../../07_Security/PCI.md), UPI-only, no card data).

## 5. Business Rules (all V1 unless noted)  → [BusinessRules.md](../../01_Business/BusinessRules.md)
- Payment: **BR-6** cash always supported · **BR-7** commission regardless of method · **BR-8** payout reconciliation.
- Commission/agreement: **BR-10** commission rate tied to agreement (**snapshot** at trip time).
- Wallet/settlement: **BR-22** no unbounded negative balance · **BR-23** settlement cadence · **BR-48** payout wallet balance cap (forced settlement) · **BR-51** payout ledger immutable (append-only).
- Refund: **BR-31** refund only on resolved dispute/error · **BR-49** refunds to original method.
- Notification: **BR-96** payment-failure push.
- **Deferred (do not build):** BR-24/25/50 coupons, BR-26/35–39 incentives, BR-30 promo abuse → all P2.

## 6. Design & Data Flow
- **Services:** payments-service (payment capture, commission ledger, receivables, payout runs, refunds). See [Microservices.md](../../04_Architecture/Microservices.md) / [LLD.md](../../04_Architecture/LLD.md).
- **Data flow:** [DataFlow.md](../../04_Architecture/DataFlow.md) Payment flow. Commission is computed **asynchronously**, triggered by domain events, never in the payment API's synchronous response ([PaymentAPI.md](../../06_APIs/PaymentAPI.md) Commission Note).
- **Events:** consumes `RideCompleted` (from ride-service) — this is the **commission trigger** per [EventArchitecture.md](../../04_Architecture/EventArchitecture.md): commission is a receivable owed at trip completion regardless of payment method (BR-7), so it books on `RideCompleted` (idempotent per `ride_id`), **not** on `PaymentCaptured`, which reflects only the digital settlement path. Emits `PaymentCaptured`, `PaymentFailed` (BR-96), `PayoutProcessed` via the transactional **outbox** ([EventArchitecture.md](../../04_Architecture/EventArchitecture.md)). The UPI gateway webhook is made **idempotent** via `payment_events.gateway_event_id` (UNIQUE): a redelivered/out-of-order callback is recorded once, requires `signature_verified=true` before any effect, and applies to `payments.status` only through a monotonic state guard (`failed→captured` allowed, `captured→pending` rejected) — see [Schema.md](../../05_Database/Schema.md) payments_service.

## 7. API Contracts  → [PaymentAPI.md](../../06_APIs/PaymentAPI.md) · [WalletAPI.md](../../06_APIs/WalletAPI.md)
- Rider/driver-facing: `POST /payments/{ride_id}/upi/initiate` · `POST /payments/{ride_id}/upi/confirm` (ZRT-3002 gateway timeout → cash fallback) · `POST /payments/{ride_id}/cash/confirm` · `GET /payments/{ride_id}`.
- Internal: `POST /payments/webhooks/upi-gateway` (gateway-authenticated, idempotent).
- Wallet/Finance: `GET /wallet/drivers/{id}/ledger` · `GET /wallet/drivers/{id}/receivables` · `POST /wallet/payouts/run` (ZRT-3001 receivable > balance → `flagged_for_review`) · `GET /wallet/reconciliation-report`.
- Driver-side: `POST /drivers/{id}/trips/{ride_id}/payment-method`, `GET /drivers/{id}/earnings`, `GET /drivers/{id}/payouts` ([DriverAPI.md](../../06_APIs/DriverAPI.md)).

## 8. Database  → [Schema.md](../../05_Database/Schema.md) · [AuditTables.md](../../05_Database/AuditTables.md)
- **Primary writer of (payments-service schema):** `payments`, `commission_ledger_entries` (**append-only**, `commission_rate` snapshot BR-10/BR-51), `cash_receivables` (BR-7/BR-8), `payout_runs` (BR-8/BR-23/BR-48), `refunds` (BR-31/BR-49), `payment_events` (webhook idempotency), payments-service `outbox`.
- **Reads/consumes:** `fares.final_amount` (immutable, from pricing) by UUID; `union_agreements` terms (partner) by UUID; driver `user_id`; `disputes.status='resolved'` (support-service) as the BR-31 precondition before a `refunds` row may be created — the audit link back is `disputes.adjustment_ledger_entry_id` / `refund_id` (cross-service by UUID, no FK — [Schema.md](../../05_Database/Schema.md) support_service note).
- Money is `numeric` never float; corrections are new rows (`entry_type='adjustment'`), never edits ([AuditTables.md](../../05_Database/AuditTables.md), [NamingConvention.md](../../05_Database/NamingConvention.md)).

## 9. Constraints & Assumptions
- **Constraints:** `numeric` for all `_amount`/`_rate`; ledgers append-only with no PATCH/PUT endpoint (BR-51); commission is booked from the `RideCompleted` event via the transactional **outbox**, never in-band ([EventArchitecture.md](../../04_Architecture/EventArchitecture.md) — the outbox pattern that closes the dual-write gap); webhook idempotency mandatory (`payment_events.gateway_event_id` UNIQUE + `signature_verified` + monotonic state guard); no cross-service FK — `ride_id`/`driver_id`/`fare_id` are UUID columns kept consistent via events; UPI-only keeps PCI scope minimal ([PCI.md](../../07_Security/PCI.md)).
- **Assumptions:** UPI gateway reachable but flaky (must fall back to cash, ES-9); `fares` is finalized and immutable before payment opens; union agreement + rate exist for attributed drivers (else independent-driver default rate).

## 10. Edge Cases & Error Handling  → [ErrorScenarios.md](../../03_Requirements/ErrorScenarios.md)
- **ES-9** UPI fails/times out → fall back to cash confirmation; trip completion never blocked (ZRT-3002).
- **ES-10** driver disputes recorded payment method → route to Admin dispute queue with audit trail (FR-36); never auto-resolve.
- **ES-11** cash receivable exceeds payout balance → `flagged_for_review`, manual Finance review; no silent negative balance and no whole-batch failure (ZRT-3001, BR-22).
- **ES-12** union payout routing fails (bad bank details) → **hold** the affected portion, alert Finance; never drop or misroute funds.
- **Duplicate webhook / double-capture** → second delivery with the same gateway reference is a no-op via `payment_events` (feature-specific; add to ErrorScenarios.md if catalogued).

## 11. Testing & Validation  → [TestingStrategy.md](../../11_Testing/TestingStrategy.md)
- **Unit:** commission math at agreement-snapshot rate (BR-7/BR-10); receivable netting (BR-8); payout cap forced-settlement (BR-48); refund-to-original-method (BR-49).
- **Integration (real DB):** `RideCompleted` → exactly one ledger entry; cash-vs-UPI produce identical commission (AC-9); payout nets receivable and shows it in earnings (AC-10); ledger append-only enforced (no update path).
- **Money-control tests (README DoD, [SecurityTesting.md](../../11_Testing/SecurityTesting.md)):** **webhook idempotency** (replayed gateway callback captures once); **outbox no-loss** (kill relay → no lost `PaymentCaptured`/`PayoutProcessed`); no double-capture under concurrent confirm.
- **BR-traceability:** each V1 BR above has ≥1 named test.

## 12. Acceptance Criteria (the "done" contract)
1. Commission books on **`RideCompleted`** (idempotent per `ride_id`), so a completed cash trip records commission as a receivable against the driver **identically** to a UPI trip — it does not wait on payment capture (AC-9/BR-7).
2. A completed UPI trip captures payment exactly once even if the gateway webhook is delivered multiple times (webhook idempotency via `payment_events`).
3. Commission is booked at the union-agreement rate **snapshotted at trip time**, not the current rate, and the ledger entry is immutable thereafter (BR-10/BR-51).
4. At payout, the outstanding cash receivable is deducted before disbursement and the deduction is visible in the driver's earnings dashboard (AC-10/BR-8).
5. When a UPI payment fails/times out, the rider/driver is offered cash confirmation and the trip still completes — never blocked (ES-9/ZRT-3002).
6. A driver whose receivable exceeds their earned balance is placed in `flagged_for_review`, not silently negative, and the rest of the payout batch still processes (ES-11/ZRT-3001).
7. A failed union payout route holds only the affected portion and alerts Finance; other payouts are unaffected (ES-12).
8. A refund issued on a resolved dispute goes to the **original** method and appears as a new ledger `adjustment` row, never an edit (BR-31/BR-49/BR-51).
9. `PaymentCaptured`/`PayoutProcessed` events survive a relay crash (outbox no-loss) and are published exactly once in effect.

## 13. Task Breakdown
> Small, independently buildable; hand over one at a time. Each traces to a section/ID.

- **T-1** payments-service skeleton: `payments` schema + `RideCompleted` consumer that opens a payment record keyed by `ride_id` (idempotent). *(§6, §8)* — **build sub-plan: [T-1.build.md](T-1.build.md)** (T-1.1 … T-1.8).
- **T-2** `POST /payments/{ride_id}/cash/confirm` (BR-6) and the UPI pair `initiate`/`confirm` with cash fallback on ZRT-3002 (ES-9). *(FR-20/FR-21)* — **build sub-plan: [T-2.build.md](T-2.build.md)** (T-2.1 … T-2.7).
- **T-3** `POST /payments/webhooks/upi-gateway`: `payment_events.gateway_event_id` UNIQUE dedupe + `signature_verified` gate + monotonic `payments.status` guard (`failed→captured` allowed, `captured→pending` rejected) — prevents double-capture. *(§6, §9, AC-2)* — **build sub-plan: [T-3.build.md](T-3.build.md)** (T-3.1 … T-3.6).
- **T-4** commission engine: on **`RideCompleted`**, write exactly one append-only `commission_ledger_entries` row at the agreement-snapshot rate, idempotent per `ride_id` (BR-7/BR-10/BR-51). *(FR-22, AC-1/AC-3)* — **build sub-plan: [T-4.build.md](T-4.build.md)** (T-4.1 … T-4.5).
- **T-5** `cash_receivables` tracking + `GET /wallet/drivers/{id}/receivables` and `GET .../ledger` (BR-8). *(FR-23)* — **build sub-plan: [T-5.build.md](T-5.build.md)** (T-5.1 … T-5.4).
- **T-6** payout run: `POST /wallet/payouts/run` netting receivables, balance-cap forced settlement (BR-48), `flagged_for_review` on ZRT-3001, union routing hold on ES-12 (BR-10/BR-22/BR-23). *(FR-24, AC-4/AC-6/AC-7)* — **build sub-plan: [T-6.build.md](T-6.build.md)** (T-6.1 … T-6.5).
- **T-7** refunds: `refunds` table + refund allowed **only** when `disputes.status='resolved'` (BR-31), to the original method (BR-49), recorded as a new `adjustment` ledger row with the `adjustment_ledger_entry_id`/`refund_id` audit link. *(AC-8)* — **build sub-plan: [T-7.build.md](T-7.build.md)** (T-7.1 … T-7.5).
- **T-8** emit `PaymentCaptured`/`PaymentFailed`/`PayoutProcessed` via the transactional outbox; `PaymentFailed` → notification (BR-96). *(§6, AC-9)* — **build sub-plan: [T-8.build.md](T-8.build.md)** (T-8.1 … T-8.5).
- **T-9** driver-facing `GET /drivers/{id}/earnings` + `/payouts` + `POST .../payment-method`; Finance `GET /wallet/reconciliation-report`. *(§7)* — **build sub-plan: [T-9.build.md](T-9.build.md)** (T-9.1 … T-9.5).
- **T-10** tests: unit (commission/netting/cap/refund), integration (one-entry-per-trip, cash==UPI, payout netting), money-controls (webhook idempotency, outbox no-loss, no double-capture). *(§11)* — **build sub-plan: [T-10.build.md](T-10.build.md)** (T-10.1 … T-10.5).

## Definition of Done
Per [../README.md](../README.md): all 9 acceptance criteria pass; every ES-9/10/11/12 behaves as specified; NFR-12 audit + NFR-20 test-before-deploy satisfied; each V1 BR has a passing test; **webhook-idempotency and outbox-no-loss money-control tests are green**; horizontal docs remain consistent with what shipped.
