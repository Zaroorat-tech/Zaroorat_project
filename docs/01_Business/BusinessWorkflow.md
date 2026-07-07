# Business Workflow

> Status: Reviewed — 2026-07-03

The operational workflows behind Zaroorat's business — how the company operates behind the scenes — distinct from the in-app product flows a rider or driver actually sees, which are documented in [02_Product/CustomerJourney.md](../02_Product/CustomerJourney.md) and [02_Product/DriverJourney.md](../02_Product/DriverJourney.md). These are the processes Business/Ops/Finance/Support run to make the commercial model in [BRD.md](BRD.md) actually work.

**Not duplicated here:** the ride-booking flow itself (book → dispatch → match → accept → pickup → trip → payment → rating) is a *product* flow, not a business workflow — see [CustomerJourney.md](../02_Product/CustomerJourney.md) / [DriverJourney.md](../02_Product/DriverJourney.md). Engineering process workflows (incident management, feature release) are covered in [13_Operations/IncidentResponse.md](../13_Operations/IncidentResponse.md) and `10_DevOps/CI-CD.md` respectively — see Section 24.

Each workflow below carries a metadata block (Owner, Approver, SLA, KPI, Systems, Related APIs, Related DB Tables, Related Business Rules) so the process is actionable, not just descriptive. Where a concrete value doesn't exist yet in this doc set (e.g., an exact SLA hour count, or a DB table for a feature not yet in [05_Database/Schema.md](../05_Database/Schema.md)), it's marked **TBD** rather than invented.

## 1. Taxi Union Onboarding Workflow

The highest-leverage business process — see [Vision.md](../00_Project_Overview/Vision.md) guiding principles.

```
1. Identify target union (by zone priority — Srinagar first, then tourist corridors)
2. Initial outreach & relationship building (in-person, via local Business Development contact)
3. Present partnership terms: commission split, fare-floor respect (BR-9), payout routing options
4. Negotiate zone-specific terms (commission rate, fare floor, driver onboarding batch size)
5. Legal agreement review (terms vetted by Legal before signature)
6. Union KYC and bank-details verification (for revenue-share settlement routing)
7. Pilot phase: small batch of union drivers onboarded, agreement terms tested for 4-6 weeks
8. Formalize: signed revenue-share agreement, full union driver base eligible to onboard
9. Digital contract storage (signed agreement stored against the union's record, not just filed offline)
10. Ongoing relationship management: quarterly review of terms, dispute escalation path
```

**Gate:** No zone-level fare floor is configured in the system (BR-9) until step 8 or an explicit pilot agreement is on file (step 7).

| Field | Detail |
|---|---|
| Owner | Business Development |
| Approver | Business Owner (for commission/fare-floor terms) |
| SLA | TBD — target outreach-to-pilot cycle time not yet set by Business |
| KPI | Number of active union partnerships (see BRD.md Business Objectives); time from outreach to signed agreement |
| Systems Used | Admin console (union configuration), offline contract storage/CRM (tool TBD) |
| Related APIs | `06_APIs/AdminAPI.md` |
| Related DB Tables | `partner_service.union_profiles`, `partner_service.union_agreements` |
| Related Business Rules | BR-9, BR-10, BR-21 |

## 2. Driver Onboarding Workflow

```
1. Driver registers in app (independent) or is referred by an onboarded union
2. Document submission: license, vehicle registration, photo, background check where available
3. Verification review — see Section 3 (Driver Verification Workflow) for the detailed sub-process
4. Approval → driver account activated (BR-11)
5. First-ride support: in-app guidance or local orientation session for first booking
6. Driver goes fully active
```

**Target:** Registration to first completed ride in under 48 hours (see [Goals.md](../00_Project_Overview/Goals.md)).

| Field | Detail |
|---|---|
| Owner | Operations (verification queue), Business Development (union-referred drivers) |
| Approver | Admin (verification reviewer) |
| SLA | Registration → first completed ride: under 48 hours (Goals.md) |
| KPI | Onboarding completion rate; time-to-first-ride |
| Systems Used | Driver app, Admin console verification queue |
| Related APIs | `06_APIs/DriverAPI.md`, `06_APIs/AdminAPI.md` |
| Related DB Tables | `driver_service.driver_accounts`, `driver_service.driver_documents` |
| Related Business Rules | BR-11, BR-12, BR-66, BR-71 |

## 3. Driver Verification Workflow

Split out from onboarding because document/vehicle/background verification is its own process with its own failure modes and reviewers.

```
1. Document upload (license, vehicle registration/RC, insurance, photo)
2. Automated document check (OCR / verification-API where integrated; provider TBD)
3. Vehicle inspection and insurance verification (BR-67, BR-68, BR-71)
4. Background/police verification where available in the jurisdiction
5. Manual review by Admin for anything the automated check can't confirm
6. Approved → account activation (BR-11) | Rejected → driver notified with reason, may resubmit
```

| Field | Detail |
|---|---|
| Owner | Operations (verification team) |
| Approver | Admin (manual review step) |
| SLA | TBD — target verification turnaround not yet set by Business; must fit within the 48-hour onboarding target in Section 2 |
| KPI | Verification approval rate; % resolved without manual review |
| Systems Used | Admin console verification queue; OCR/verification-API provider (TBD) |
| Related APIs | `06_APIs/AdminAPI.md`, `06_APIs/DriverAPI.md` |
| Related DB Tables | `driver_service.driver_documents` (`review_status`, `rejection_reason`), `driver_service.driver_accounts` (`status`, `verified_by_admin_id`), `driver_service.vehicles` (`verification_status`, `registration_expiry`, `insurance_expiry` — BR-67/BR-68/BR-71) |
| Related Business Rules | BR-11, BR-67, BR-68, BR-71 |

## 4. Customer Onboarding Workflow

```
1. Install app
2. Register (phone number)
3. OTP verification (BR-77–BR-81)
4. Profile setup (name, optional emergency contact for SOS/trip-sharing)
5. Location permission granted
6. Ready to book
```

| Field | Detail |
|---|---|
| Owner | Product (app-side flow), Engineering (auth backend) |
| Approver | N/A — self-service, no manual approval step |
| SLA | Real-time (registration to ready-to-book should complete in a single session) |
| KPI | Registration completion rate (started vs. finished); OTP verification success rate |
| Systems Used | Customer app, identity service |
| Related APIs | `06_APIs/CustomerAPI.md`, `06_APIs/Authentication.md` |
| Related DB Tables | `identity_service.users`, `identity_service.sessions`, `identity_service.emergency_contacts` (optional, for SOS/trip-share — step 4) |
| Related Business Rules | BR-77 through BR-82, BR-108 through BR-111 |

## 5. Dispute Resolution Workflow

```
1. Rider or driver raises a dispute (in-app or via support channel), assigned a priority (Safety, High, Normal, Low — BR-54)
2. Assigned to a support agent (BR-55)
3. Evidence collection: trip audit trail review (route, timestamps, fare — BR-14), chat/call logs where relevant
4. Driver response requested where applicable
5. Rider response / confirmation requested where applicable
6. Manager escalation if unresolved within SLA (BR-53) or if severity warrants it
7. Final decision: fare adjustment, refund (see Section 12), warning, or account action per severity
8. If union-affiliated driver involved and dispute concerns fare/commission terms, union is looped in per their agreement
9. Resolution logged and ticket closed (BR-52)
```

| Field | Detail |
|---|---|
| Owner | Operations/Support team via Admin console |
| Approver | Support Manager (escalations); Business (if union commission terms are affected) |
| SLA | 24 hours first response for non-safety issues (BR-32); safety-flagged disputes expedited (BR-33) |
| KPI | Time-to-resolution; escalation rate; repeat-dispute rate per driver/rider |
| Systems Used | Admin console, support ticketing (BR-52) |
| Related APIs | `06_APIs/AdminAPI.md` |
| Related DB Tables | `ride_service.rides`, `ride_service.ride_state_transitions`, `support_service.disputes`, `support_service.support_tickets`, `payments_service.refunds` (fare-adjustment outcome) |
| Related Business Rules | BR-14, BR-31, BR-32, BR-33, BR-52 through BR-55 |

## 6. Customer Support Workflow

General support, distinct from the dispute-specific flow in Section 5 (a dispute is one category of support ticket).

```
1. Customer/driver raises an issue (in-app support, phone, or email)
2. Ticket created with a priority level (BR-54)
3. Assigned to a support agent, exactly one owner at a time (BR-55)
4. Investigation (may include trip audit trail, account history)
5. Resolution communicated to the requester
6. Feedback/CSAT captured (optional)
7. Ticket closed only after reaching Resolved (BR-52)
```

| Field | Detail |
|---|---|
| Owner | Support team |
| Approver | Support Manager (priority overrides, escalations) |
| SLA | 24 hours first response, non-safety (BR-32) |
| KPI | First-response SLA adherence, ticket resolution time, CSAT |
| Systems Used | Support ticketing system (support-service), Admin console |
| Related APIs | `06_APIs/AdminAPI.md` |
| Related DB Tables | `support_service.support_tickets`, `support_service.ticket_events` |
| Related Business Rules | BR-32, BR-33, BR-52 through BR-55 |

## 7. Pricing & Fare Floor Configuration Workflow

```
1. Business/Pricing committee reviews market data (CompetitorResearch.md) and union agreements
2. Proposed zone pricing (base fare, distance rate, fare floor) drafted per PricingModel.md
3. Cross-check against signed union agreements for that zone (BR-9)
4. Approval by Pricing committee
5. Configuration applied in Admin console, versioned (prior config retained, not overwritten)
6. Monitored for 2-4 weeks against ride volume and driver feedback
7. Rollback to prior version if monitoring surfaces a problem, rather than an ad hoc manual edit
```

| Field | Detail |
|---|---|
| Owner | Business/Pricing, implemented via Admin console (Product/Engineering dependency) |
| Approver | Pricing Committee; Business sign-off required for changes affecting BR-1 through BR-10 |
| SLA | TBD — monitoring window is 2-4 weeks per step 6, but no formal approval-turnaround SLA set yet |
| KPI | Ride volume and driver-acceptance impact post-change; rollback frequency |
| Systems Used | Admin console pricing configuration |
| Related APIs | `06_APIs/AdminAPI.md` |
| Related DB Tables | `pricing_service.zone_rate_configs`, `pricing_service.fixed_fare_routes`, `pricing_service.fares` |
| Related Business Rules | BR-1 through BR-5, BR-9, BR-90 through BR-94 |

## 8. Seasonal Expansion Workflow (Tourist Corridor Launch)

```
1. Target corridor selected (Gulmarg → Pahalgam → Sonamarg, per ProjectScope.md)
2. Business analysis: expected demand, union landscape, competitive position (CompetitorResearch.md)
3. Union onboarding workflow (Section 1) initiated for that corridor, in parallel with:
4. Fixed-fare route table drafted (per PricingModel.md) using local market rate data
5. Connectivity resilience verified for that location (per Goals.md M2.5)
6. Driver base recruited/onboarded (target: sufficient supply before public marketing)
7. Marketing plan activated for the corridor (see Section 20)
8. Launch checklist reviewed (fixed fares live, union pilot in place, connectivity verified, driver supply sufficient)
9. Public launch, timed to land before May 1 of the target year (hard deadline — see Roadmap.md)
10. Post-launch review (30-day check against Milestones.md M3 targets)
```

| Field | Detail |
|---|---|
| Owner | Cross-functional (Business Development + Product + Engineering), sequenced against Roadmap.md Phase 3 |
| Approver | Business Owner (go/no-go on public launch) |
| SLA | Hard deadline: live before May 1 of the target year (Roadmap.md, Milestones.md M3.6) |
| KPI | Bookings processed in-corridor within first 30 days; union relationships initiated (Milestones.md M3.2–M3.4) |
| Systems Used | Admin console (zone/fixed-fare config), driver app |
| Related APIs | `06_APIs/AdminAPI.md` |
| Related DB Tables | `pricing_service.fixed_fare_routes`, `partner_service.union_profiles` |
| Related Business Rules | BR-5, BR-9, BR-76, BR-92 |

## 9. Payout & Reconciliation Workflow

```
1. Trips accrue driver earnings and Zaroorat commission (per CommissionModel.md)
2. Cash-collected commission tracked as receivable against driver (BR-7)
3. Bank/payout-instrument validation for the driver before a payout run includes them
4. Payout cycle runs (cadence TBD with Finance)
5. Tax calculation and GST treatment applied to commission revenue where applicable
6. Union-affiliated driver payouts routed per that union's agreement (direct or via union)
7. Failed payout retry (bad bank details, gateway failure) before falling back to manual resolution
8. Reconciliation and settlement report generated for Finance/Ops review
9. Audit trail retained for the payout run (see BR-34)
```

| Field | Detail |
|---|---|
| Owner | Finance/Ops, implemented via backend payout jobs (see [09_Backend/BackgroundJobs.md](../09_Backend/BackgroundJobs.md)) |
| Approver | Finance (payout run sign-off); Business (GST/tax treatment decisions) |
| SLA | TBD — payout cadence not yet fixed by Finance |
| KPI | Payout success rate on first attempt; reconciliation discrepancy rate |
| Systems Used | Backend payout jobs, Admin console (reconciliation reports) |
| Related APIs | `06_APIs/PaymentAPI.md`, `06_APIs/WalletAPI.md` |
| Related DB Tables | `payments_service.payments`, `payments_service.commission_ledger_entries`, `payments_service.cash_receivables`, `payments_service.payout_runs` |
| Related Business Rules | BR-7, BR-8, BR-22, BR-23, BR-48, BR-51 |

## 10. Union Settlement Workflow

Distinct from individual driver payout (Section 9) — this is the union's own revenue-share settlement.

```
1. Completed rides attributed to union-affiliated drivers aggregated for the settlement period
2. Commission split calculated per the union's signed agreement (BR-10)
3. Union's revenue share computed
4. Settlement executed (routed per the union's agreed payout method)
5. Invoice/statement generated for the union's records
```

| Field | Detail |
|---|---|
| Owner | Finance/Ops |
| Approver | Business (any dispute over the agreed split) |
| SLA | TBD — tied to the payout cadence set in Section 9 |
| KPI | Settlement accuracy (disputes per settlement cycle); on-time settlement rate |
| Systems Used | Backend payout jobs, Admin console |
| Related APIs | `06_APIs/PaymentAPI.md`, `06_APIs/AdminAPI.md` |
| Related DB Tables | `payments_service.commission_ledger_entries` (`union_id`), `partner_service.union_agreements` |
| Related Business Rules | BR-9, BR-10, BR-21 |

## 11. Refund Workflow

```
1. Refund request raised (rider-initiated dispute outcome, confirmed platform/pricing error, or no-fault cancellation — BR-31)
2. Validation against BR-31 eligibility (never a unilateral goodwill gesture without a logged reason)
3. Approval (support agent within authority limit, or Manager escalation for larger amounts)
4. Routed through the payment gateway to the original payment method — never as stored wallet credit (BR-49)
5. Refund completion confirmed and logged against the trip's audit trail
```

| Field | Detail |
|---|---|
| Owner | Operations/Support, executed via Finance/payment gateway |
| Approver | Support Manager above an admin-configured amount threshold (threshold TBD) |
| SLA | TBD — no explicit refund-turnaround SLA set yet; should sit within the general support SLA (BR-32) |
| KPI | Refund approval-to-completion time; refund rate as % of completed trips |
| Systems Used | Admin console, payment gateway |
| Related APIs | `06_APIs/PaymentAPI.md` |
| Related DB Tables | `payments_service.payments`, `payments_service.refunds`, `support_service.disputes` (resolved-dispute precondition, BR-31) |
| Related Business Rules | BR-31, BR-49 |

## 12. Driver Incentive Workflow

```
1. Trips completed and tracked against the relevant incentive type (daily, weekly, quest, peak-hour — BR-35 through BR-38)
2. Target-achievement check run at the incentive's defined boundary (day/week/quest window/peak period)
3. Bonus amount calculated
4. Bonus credited to the driver's payout wallet (BR-26, BR-48)
5. Included in the next payout run (Section 9)
```

| Field | Detail |
|---|---|
| Owner | Finance/Ops (calculation), Business (incentive program design) |
| Approver | Business (incentive thresholds and amounts) |
| SLA | Bonus calculated and credited within the same payout cycle it's earned in (target; not yet formally committed) |
| KPI | Incentive spend as % of GBV; driver behavior change (completion rate, active hours) attributable to incentive |
| Systems Used | Backend payout jobs |
| Related APIs | `06_APIs/WalletAPI.md` |
| Related DB Tables | `payments_service.payout_runs`; incentive-specific tracking tables **deferred to Phase 2** (per [RuleTraceabilityMatrix.md](RuleTraceabilityMatrix.md)) — driver incentives are not a V1 feature |
| Related Business Rules | BR-26, BR-35 through BR-39, BR-48 |

## 13. Referral Workflow (Future — not in V1 scope)

Deferred alongside the Referral Rules category in [BusinessRules.md](BusinessRules.md) — documented here so the process is ready to execute once Business decides to build it, not because it's scheduled for V1.

```
1. Existing user invites a friend (referral link/code)
2. Invitee registers, referral attribution recorded
3. Invitee completes their first ride (activation condition — BR-104)
4. Reward calculated (subject to no-self-referral and device-dedup checks — BR-105, BR-106)
5. Reward credited (rider: at fare-calculation time, not stored wallet credit, per BR-50; driver: payout wallet, BR-39)
```

| Field | Detail |
|---|---|
| Owner | Growth/Marketing (once built) |
| Approver | Business |
| SLA | N/A — not built |
| KPI | Referral activation rate (invited → first ride completed) |
| Systems Used | TBD |
| Related APIs | TBD — no referral endpoints exist yet |
| Related DB Tables | TBD — not yet in Schema.md |
| Related Business Rules | BR-39, BR-104 through BR-107 |

## 14. Driver Suspension Workflow

```
1. Complaint or fraud/rating signal received (see Section 15, BusinessRules.md Fraud Prevention Rules)
2. Investigation opened
3. Temporary suspension applied where risk warrants it, pending investigation (BR-28)
4. Review of evidence and driver response
5. Outcome: reinstatement, continued suspension, or permanent ban — each logged with a reason code (BR-28)
```

| Field | Detail |
|---|---|
| Owner | Operations/Trust & Safety |
| Approver | Operations Manager (temporary suspension); Business + Legal for a permanent ban (per BusinessRules.md sign-off ranges) |
| SLA | TBD — investigation turnaround not yet set |
| KPI | Suspension-to-resolution time; suspension reversal rate (false positives) |
| Systems Used | Admin console |
| Related APIs | `06_APIs/AdminAPI.md` |
| Related DB Tables | `driver_service.driver_accounts` (`status`) |
| Related Business Rules | BR-27, BR-28, BR-43 through BR-47, BR-89 |

## 15. Driver Offboarding Workflow

```
1. Driver requests exit (voluntary) or is offboarded following a suspension outcome (Section 14)
2. Pending earnings/incentives finalized
3. Outstanding cash-commission receivables reconciled (BR-8) before final settlement
4. Final payout/wallet settlement executed
5. Account deactivated; union attribution (if any) updated (BR-12)
```

| Field | Detail |
|---|---|
| Owner | Operations/Finance |
| Approver | Operations Manager |
| SLA | TBD |
| KPI | Time from exit request to final settlement |
| Systems Used | Admin console, backend payout jobs |
| Related APIs | `06_APIs/DriverAPI.md`, `06_APIs/AdminAPI.md`, `06_APIs/WalletAPI.md` |
| Related DB Tables | `driver_service.driver_accounts`, `payments_service.cash_receivables`, `payments_service.payout_runs` |
| Related Business Rules | BR-8, BR-12, BR-51 |

## 16. SOS Workflow

```
1. SOS pressed by rider or driver during an active trip
2. Alert reaches backend (queued if offline, sent immediately on reconnect — BR-13)
3. Fans out simultaneously across push, SMS, and configured emergency contacts (BR-97) — never sequentially
4. Support/Trust & Safety team notified for immediate review (BR-33)
5. Local authorities contacted where warranted (regional protocol, not solely an app decision)
6. Case tracked through to resolution and closed
```

| Field | Detail |
|---|---|
| Owner | Trust & Safety / Operations |
| Approver | Operations Manager (case closure) |
| SLA | Acknowledged within 60 seconds (Goals.md); disputes/cases expedited ahead of standard SLA queue (BR-33) |
| KPI | SOS acknowledgment time; % of trips using live trip-sharing (Goals.md target: 90%+) |
| Systems Used | Mobile apps, notification service, Admin console |
| Related APIs | `06_APIs/NotificationAPI.md`, `06_APIs/AdminAPI.md` |
| Related DB Tables | `safety_service.sos_events`, `safety_service.trip_share_sessions`, `identity_service.emergency_contacts` (fan-out targets, BR-97) |
| Related Business Rules | BR-13, BR-33, BR-97 |

## 17. Lost Item Workflow

```
1. Rider reports a lost item (in-app support or via Customer Support Workflow, Section 6)
2. Support ticket created, linked to the specific trip record
3. Driver contacted through the platform (masked contact per BR-102 principle, extended here to post-trip)
4. Recovery arranged directly between rider and driver, or via a designated handoff point
5. Ticket closed once recovery is confirmed or the rider withdraws the request
```

| Field | Detail |
|---|---|
| Owner | Support team |
| Approver | N/A — standard support ticket handling |
| SLA | Within general support SLA (BR-32) |
| KPI | Resolution rate; time-to-driver-contact |
| Systems Used | Admin console, support ticketing |
| Related APIs | `06_APIs/AdminAPI.md`, `06_APIs/NotificationAPI.md` |
| Related DB Tables | `ride_service.rides` (trip lookup), `support_service.support_tickets` |
| Related Business Rules | BR-14 (trip lookup), BR-52 |

## 18. Fraud Investigation Workflow

```
1. Fraud signal detected (fake GPS, duplicate account, promo abuse, location spoofing — BR-43 through BR-47, BR-30)
2. Risk score assigned
3. Review by Trust & Safety
4. Account/trip suspended pending investigation where risk warrants it
5. Investigation completed (evidence gathered, pattern checked against known fraud vectors)
6. Decision: cleared, warned, suspended (Section 14), or reported per regulatory obligation
```

| Field | Detail |
|---|---|
| Owner | Trust & Safety |
| Approver | Operations Manager; Business + Legal for account termination (per BusinessRules.md sign-off ranges) |
| SLA | TBD |
| KPI | False-positive rate; fraud-loss avoided; time-to-decision |
| Systems Used | Admin console, fraud-detection tooling (provider TBD) |
| Related APIs | `06_APIs/AdminAPI.md` |
| Related DB Tables | `ride_service.rides`, `ride_service.ride_gps_traces` (BR-29/BR-47 checks), `driver_service.driver_accounts`, `safety_service.fraud_flags` (V1 flag capture; scoring engine deferred to P2) |
| Related Business Rules | BR-29, BR-30, BR-43 through BR-47 |

## 19. Marketing Workflow

```
1. Campaign proposed (driver recruitment, rider acquisition, or corridor-launch marketing — see BRD.md Go-To-Market Strategy)
2. Approval (budget, messaging, target zone)
3. Launch across chosen channel(s)
4. Analytics tracked against campaign goals (Section 21)
5. Optimization/iteration based on results
```

| Field | Detail |
|---|---|
| Owner | Marketing/Growth |
| Approver | Business (budget and messaging) |
| SLA | TBD |
| KPI | Cost per driver/rider acquired; campaign-attributed bookings |
| Systems Used | Marketing tooling (TBD), analytics pipeline (Section 21) |
| Related APIs | N/A — external marketing tooling, not a Zaroorat backend service |
| Related DB Tables | N/A directly; campaign attribution joins to analytics events (Section 21) |
| Related Business Rules | None directly — see BRD.md Go-To-Market Strategy |

## 20. Analytics Workflow

```
1. Ride/business event occurs (completion, cancellation, dispute, etc. — BR-123, BR-124)
2. Event emitted to the analytics pipeline
3. Data lands in the analytics warehouse (PII excluded by default — BR-125)
4. Dashboards updated for Business/Product/Ops consumption
5. Business reports generated for KPI tracking (see BRD.md KPIs)
```

| Field | Detail |
|---|---|
| Owner | Data/Analytics (function TBD — not yet a named team) |
| Approver | N/A — read-only reporting pipeline |
| SLA | TBD |
| KPI | Dashboard data freshness/lag |
| Systems Used | Analytics warehouse/BI tooling (provider TBD) |
| Related APIs | N/A — consumes events, not a request/response API |
| Related DB Tables | Sources from all services' tables; dedicated analytics warehouse schema **TBD** |
| Related Business Rules | BR-123 through BR-126 |

## 21. Finance Workflow

```
1. Revenue recognized (commission per completed ride — CommissionModel.md)
2. Expenses tracked (driver incentives, union revenue-share, operational costs)
3. Commission reconciled against cash receivables (BR-7, BR-8)
4. GST/tax treatment applied
5. Financial reports generated for Business review (GBV, net revenue, contribution margin — BRD.md KPIs)
```

| Field | Detail |
|---|---|
| Owner | Finance |
| Approver | Business (for reports feeding investor/board reporting) |
| SLA | TBD — reporting cadence (monthly, per RiskAnalysis.md Financial Risks tracking) |
| KPI | GBV, net revenue, contribution margin per ride (BRD.md KPIs) |
| Systems Used | Backend payout jobs, Admin console reporting, accounting tooling (TBD) |
| Related APIs | `06_APIs/PaymentAPI.md` |
| Related DB Tables | `payments_service.commission_ledger_entries`, `payments_service.cash_receivables`, `payments_service.payout_runs` |
| Related Business Rules | BR-7, BR-8, BR-10 |

## 22. Regulatory Workflow

```
1. New or changed regulation identified (transport permits, data privacy, consumer protection — see BRD.md Regulatory Compliance)
2. Legal review of applicability and required changes
3. Business review (commercial/operational impact)
4. Engineering scoping (if a product/system change is required)
5. Deployment of the required change, tracked against the regulation's compliance deadline
```

| Field | Detail |
|---|---|
| Owner | Legal/Business |
| Approver | Business Owner |
| SLA | Driven by the regulation's own compliance deadline, not an internal SLA |
| KPI | Compliance-gap closure time |
| Systems Used | Varies by regulation — Admin console, backend services, or process-only |
| Related APIs | Varies |
| Related DB Tables | Varies |
| Related Business Rules | BR-15, BusinessRules.md Data Privacy Rules |

## 23. Engineering Process Workflows (See Also)

Incident management and feature release are engineering/SRE processes, not business workflows, and are intentionally not duplicated here:

- **Incident Management** → [13_Operations/IncidentResponse.md](../13_Operations/IncidentResponse.md)
- **Feature Release** → `10_DevOps/CI-CD.md`

## Workflow Change Process

New or changed workflows that touch commission, fare floors, or regulatory compliance require Business sign-off (mirrors the change process in [BusinessRules.md](BusinessRules.md)). Workflows marked with a **TBD** field should not be treated as blocking — they indicate an open decision for the named owner, not a defect in this document.

