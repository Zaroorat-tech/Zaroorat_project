# Business Rules

> Status: Reviewed — 2026-07-02

Concrete, testable rules that constrain how the product and pricing must behave. Where [BRD.md](BRD.md) explains *why* the business operates this way, this document states the rule precisely enough for Product and Engineering to implement and QA against.

Numeric defaults shown in parentheses (e.g., "default 15s", "default 5 minutes") are placeholders pending Business confirmation — they exist so Engineering has something concrete to build against, not because the value has been formally agreed. Treat any such default as TBD until BusinessRules status moves from "Reviewed" to "Stable."

> **Scope & phasing (added 2026-07-03):** This document states rules for the full product vision; **not every rule is Phase 1 (V1)**. The authoritative mapping of each rule to a Phase (V1 / P2 / Future) and its implementing artifact is [RuleTraceabilityMatrix.md](RuleTraceabilityMatrix.md). Notably, **Coupons/Promotions (BR-24, BR-25, BR-30, BR-50), Driver Incentives (BR-26, BR-35–BR-38), signal-based Dynamic Pricing (BR-90–BR-93), advanced fraud scoring (BR-43, BR-45–BR-47), data export (BR-118), and union-zone dispatch rotation (BR-21) are deferred to Phase 2** — in addition to the Chat, Referral, and AI categories already marked Future below. Do not scope V1 from this document alone; scope it from the traceability matrix.

## Pricing & Fare Rules

| Rule | Detail |
|---|---|
| **BR-1: Upfront fare display** | Every ride must display a fare (fixed or estimated) before the rider confirms booking. No booking flow may skip this step. |
| **BR-2: Fare floor enforcement** | In a union-controlled zone, the calculated fare must never be set below that zone's agreed fare floor. The system must reject/adjust any calculated fare that would violate this. |
| **BR-3: No post-confirmation repricing** | Once a fare is confirmed, it cannot change for reasons within Zaroorat's control. Rider-requested route changes are a separate, explicitly disclosed adjustment. |
| **BR-4: Bounded seasonal/weekend adjustment** | Seasonal and weekend price adjustments must stay within admin-configured bounds (see [PricingModel.md](PricingModel.md)) — no unbounded surge multiplier. |
| **BR-5: Fixed-fare tourist routes** | Predefined tourist-corridor routes use a flat fare table, not the standard distance/time calculation. |

## Payment Rules

| Rule | Detail |
|---|---|
| **BR-6: Cash always supported** | Cash must remain a valid payment method for every ride indefinitely — the product cannot force cashless-only, given regional payment adoption realities (see [BRD.md](BRD.md)). |
| **BR-7: Commission applies regardless of payment method** | Zaroorat's commission is owed on every completed ride whether paid by cash or UPI; cash-collected commission is tracked as a receivable against the driver. |
| **BR-8: Driver payout reconciliation** | A driver's digital payout balance must reconcile against outstanding cash-commission receivables before payout — a driver cannot accumulate unpaid commission indefinitely without it affecting payout. |

## Union & Driver Rules

| Rule | Detail |
|---|---|
| **BR-9: Union agreement required for zone-level fare floors** | A fare floor can only be configured for a zone if there is a corresponding signed or pilot union agreement on file. No unilateral fare floors without an agreement. |
| **BR-10: Commission rate tied to signed agreement** | A driver's or union's commission rate in the system must match the rate in their signed agreement (see [CommissionModel.md](CommissionModel.md)) — no ad hoc rate overrides outside that process. |
| **BR-11: Driver verification before activation** | A driver cannot go online/accept rides until document verification (license, vehicle registration, background check where available) is complete — see [ProjectScope.md](../00_Project_Overview/ProjectScope.md). |
| **BR-12: Union-affiliated driver identification** | The system must be able to attribute each driver to their union (or mark them independent), since payout routing and commission terms depend on this (see [CommissionModel.md](CommissionModel.md)). |

## Safety Rules

| Rule | Detail |
|---|---|
| **BR-13: SOS availability** | The SOS button must be accessible from the active-trip screen at all times during a trip, regardless of connectivity state (queues the alert if offline, sends immediately on reconnect). |
| **BR-14: Trip audit trail** | Every trip must retain a full audit trail (route, timestamps, driver/rider IDs, fare) sufficient to resolve a dispute — see [07_Security/AuditLogs.md](../07_Security/AuditLogs.md). |

## Regulatory Rules

| Rule | Detail |
|---|---|
| **BR-15: Regional compliance** | Zaroorat must confirm and comply with applicable Jammu & Kashmir transport/ride-hailing regulations before operating in a given zone — this is a launch gate, not a post-launch cleanup item (see [BRD.md](BRD.md) Assumptions). |

## Ride Rules

| Rule | Detail |
|---|---|
| **BR-16: Driver acceptance timeout** | A dispatched driver has a fixed window (admin-configured, default 15s) to accept a ride request before it re-dispatches to the next eligible driver. |
| **BR-17: Rider cancellation window** | A rider may cancel without a cancellation fee within a configured grace period after confirmation (default 2 minutes), or before the driver starts moving toward pickup, whichever is later. |
| **BR-18: No-show handling** | If a driver waits at pickup beyond the configured no-show window (default 5 minutes) and cannot reach the rider, the trip is marked a no-show and a no-show fee may apply. |

## Matching & Dispatch Rules

| Rule | Detail |
|---|---|
| **BR-19: Nearest-eligible-driver first** | Dispatch must offer a ride to the nearest eligible (online, verified, not already on a trip) driver before considering farther drivers. |
| **BR-20: Re-dispatch on decline/timeout** | If a driver declines or times out (BR-16), the system must automatically re-dispatch to the next eligible driver without rider intervention. |
| **BR-21: Union zone dispatch priority** | Within a union-controlled zone, dispatch must respect any union-agreed driver priority or rotation rules on file, where such an agreement exists. |

## Wallet & Settlement Rules

| Rule | Detail |
|---|---|
| **BR-22: No unbounded negative wallet balance** | A driver's wallet balance may go negative only up to an admin-configured limit; beyond that limit, the driver is blocked from going online until settled. |
| **BR-23: Settlement cadence** | Driver payouts are settled on a fixed schedule (see [WalletAPI.md](../06_APIs/WalletAPI.md)); ad hoc off-cycle payouts require explicit admin approval. |
| **BR-48: Driver payout wallet balance cap** | A driver's payout/earnings wallet balance may not exceed an admin-configured maximum before a settlement is forced. This applies to the driver-side earnings ledger only — Zaroorat has no rider-facing wallet product in V1 (see [ProjectScope.md](../00_Project_Overview/ProjectScope.md)). |
| **BR-49: Rider refunds go to the original payment method** | A rider refund is issued back to the original payment method (UPI/gateway) or reconciled as a cash adjustment; it is never stored as wallet credit, since V1 has no rider-facing wallet to hold a balance. |
| **BR-50: Promotions apply at fare time, not as stored credit** | Promotional discounts (BR-24, BR-25) reduce the fare at calculation time; they are not issued as stored wallet credit, for the same reason as BR-49. |
| **BR-51: Driver payout ledger is immutable** | The driver payout/earnings ledger is append-only; a correction is made via an offsetting entry, never by editing or deleting a prior ledger row. |

## Coupon & Promotion Rules

| Rule | Detail |
|---|---|
| **BR-24: Coupon eligibility enforced server-side** | Coupon/promo validity (expiry, zone, user eligibility, usage cap) must be validated server-side at fare-confirmation time, never trusted from the client. |
| **BR-25: Promotions cannot violate fare floors** | A promotional discount applies to Zaroorat's commission/margin, never to the union fare floor (BR-2) — a discounted rider-facing fare can never breach the floor the driver is paid against. |

## Driver Incentive Rules

| Rule | Detail |
|---|---|
| **BR-26: Incentive payout tied to verified completion** | Driver incentives (e.g., trip-count bonuses) accrue only against trips marked completed with a valid audit trail (BR-14) — never against accepted or cancelled trips. |
| **BR-35: Daily bonus** | A daily trip-count or earnings bonus is evaluated once per operating day against admin-configured thresholds. |
| **BR-36: Weekly bonus** | A weekly bonus is evaluated on a rolling admin-configured week boundary, independent of daily bonuses. |
| **BR-37: Quest/milestone bonus** | Multi-trip quest bonuses (e.g., "20 trips in 3 days") track progress against a defined window and expire if the window closes before completion. |
| **BR-38: Peak-hour bonus** | Peak-hour bonuses apply only to trips completed within admin-configured peak windows and stack with, but do not replace, base incentive calculations. |
| **BR-39: Referral bonus payout (Future)** | A driver referral bonus, once referrals ship (see Referral Rules), follows the same activation condition as rider referrals (BR-104) — not paid until the referred driver completes a minimum number of verified trips. Deferred alongside the Referral Rules category. |

## Rating, Review & Suspension Rules

| Rule | Detail |
|---|---|
| **BR-27: Rating-based review threshold** | A driver whose rolling average rating falls below an admin-configured threshold is flagged for manual review — never auto-deactivated by the rating alone. |
| **BR-28: Suspension requires a recorded reason** | Any driver or rider suspension must be logged with a reason code and timestamp, retrievable for dispute resolution (see [AuditLogs.md](../07_Security/AuditLogs.md)). |
| **BR-40: One rating per completed trip, per side** | Each rider and each driver may submit exactly one rating/review for a given completed trip. |
| **BR-41: Ratings are immutable after submission** | A submitted rating cannot be edited by the submitter once saved; corrections go through a support-mediated dispute, not a direct edit. |
| **BR-42: Rating submission window** | A rating may be submitted only within an admin-configured window after trip completion (default 7 days); after that, the trip is no longer rateable. |

## Fraud Prevention Rules

| Rule | Detail |
|---|---|
| **BR-29: GPS-fare consistency check** | A completed trip's fare must be consistent with its recorded GPS route/distance within a tolerance band; large deviations are flagged for review before payout. |
| **BR-30: Promo abuse rate-limiting** | Coupon redemption is rate-limited per rider, device, and payment instrument to prevent duplicate/device-abuse of promotions. |
| **BR-43: Fake GPS / mock-location detection** | Trips originating from a device flagged for mock-location or GPS-spoofing signals are held for review before payout or rating impact. |
| **BR-44: Duplicate account detection** | Signup and login flows check for duplicate accounts via phone, payment instrument, and device fingerprint; duplicates are flagged, not silently merged. |
| **BR-45: VPN/proxy detection (where required)** | In zones where regulatory or fraud policy requires it, connections through detected VPN/proxy services may be flagged or restricted. |
| **BR-46: Rooted/jailbroken device policy** | The platform may restrict payment or wallet-affecting actions from devices detected as rooted/jailbroken, per admin-configured policy. |
| **BR-47: Location-spoofing detection on active trips** | GPS traces inconsistent with plausible vehicle movement during an active trip are flagged for fraud review, independent of the post-trip check in BR-29. |

## Refund Rules

| Rule | Detail |
|---|---|
| **BR-31: Refunds require a resolved dispute or platform error** | A fare refund can only be issued against a resolved dispute, a confirmed platform/pricing error, or a no-fault cancellation — never as a unilateral goodwill gesture without a logged reason. |

## Support & SLA Rules

| Rule | Detail |
|---|---|
| **BR-32: Support first-response SLA** | Rider/driver support requests must receive a first response within an admin-configured SLA window (target: 24 hours for non-safety issues). |
| **BR-33: Safety-flagged disputes are expedited** | Any dispute flagged safety-related (SOS trigger, accident, harassment) bypasses standard SLA queueing and is routed for immediate review. |
| **BR-52: Ticket state model** | Support tickets follow a defined state model (Open → In Progress → Awaiting User → Resolved → Closed); no ticket closes without reaching Resolved first. |
| **BR-53: Escalation matrix** | Tickets unresolved past their SLA window auto-escalate per a defined escalation matrix rather than remaining with the original assignee indefinitely. |
| **BR-54: Priority levels** | Every ticket is assigned a priority (Safety, High, Normal, Low) at creation, and priority — not creation order — determines queue position. |
| **BR-55: Ticket ownership** | A ticket has exactly one owning agent at any time; reassignment is logged, not silent. |

## Data Retention Rules

| Rule | Detail |
|---|---|
| **BR-34: Minimum retention for audit/dispute data** | Trip audit trails (BR-14), GPS traces, and payment records must be retained for a minimum period sufficient to cover dispute and regulatory windows before deletion or anonymization. |

## Ride Lifecycle Rules

| Rule | Detail |
|---|---|
| **BR-56: Defined ride state machine** | Every ride moves through a fixed set of states — Requested → Searching → Driver Assigned → Driver Accepted → Driver Arriving → Driver Arrived → Ride Started → Ride In Progress → Ride Completed → Payment Completed → Closed. No service may write a state outside this set. |
| **BR-57: Sequential transitions only** | A ride may not skip or jump between non-adjacent states (e.g., Requested directly to Ride Started); each transition is validated against the current state. |
| **BR-58: No restart after completion** | Once a ride reaches Ride Completed, it cannot transition back to an active state; a follow-up need is always a new ride. |
| **BR-59: Completed rides are archived, never deleted** | A closed ride's record is retained per BR-34 and may be archived for storage purposes, but is never hard-deleted. |
| **BR-60: One active ride per rider/driver** | A rider or driver may have at most one non-terminal-state ride at a time. |
| **BR-61: Immutable core trip identity** | A ride's ID, rider, and driver assignment are immutable once set; a reassignment (e.g., driver cancellation) creates a new assignment event, not an edit of history. |

## Driver Availability Rules

| Rule | Detail |
|---|---|
| **BR-62: One active ride per driver** | A driver can be assigned only one active ride at a time — never two concurrent trips (reinforces BR-60 from the driver side). |
| **BR-63: Offline drivers are excluded from matching** | A driver marked offline cannot receive ride requests under any circumstance. |
| **BR-64: Location ping frequency** | An online driver's app must report location at an admin-configured interval (default every 2–5 seconds) while online. |
| **BR-65: Auto-offline on missed pings** | A driver whose location pings lapse beyond a configured threshold is automatically marked offline until connectivity resumes. |
| **BR-66: Going online requires good standing** | A driver can only go online with a valid verified session (BR-11) and a vehicle in good standing (see Vehicle Rules). |

## Vehicle Rules

| Rule | Detail |
|---|---|
| **BR-67: Expired insurance forces offline** | A vehicle with expired insurance automatically takes its driver offline until a valid insurance record is uploaded and verified. |
| **BR-68: Expired registration blocks ride acceptance** | A vehicle with an expired registration certificate (RC) cannot be used to accept rides. |
| **BR-69: Vehicle category must match booking** | The vehicle dispatched must match the category the rider booked (e.g., a car cannot fulfill a bike booking). |
| **BR-70: One driver session per vehicle** | A vehicle can be actively linked to only one online driver session at a time. |
| **BR-71: Vehicle verification gate** | A vehicle must pass document verification before its first ride, and must be re-verified whenever its registration or insurance changes. |

## Location Rules

| Rule | Detail |
|---|---|
| **BR-72: Pickup must be in a supported zone** | A ride cannot be requested with a pickup point outside a supported operating zone. |
| **BR-73: Destination bounded by service area** | A destination outside the allowed service area is blocked unless intercity/outstation rides are explicitly enabled for that route. |
| **BR-74: GPS accuracy threshold before ride start** | Ride start requires GPS accuracy better than an admin-configured threshold; below it, the app falls back to a manual confirmation step. |
| **BR-75: Zone boundaries are admin-configured** | Operating-zone boundaries are defined and versioned in the admin console — never hardcoded into client apps. |
| **BR-76: Tourist-corridor routes use geofenced definitions** | Fixed-fare tourist routes (BR-5) are matched against geofenced route definitions, not simple point-to-point distance. |

## Authentication & OTP Rules

| Rule | Detail |
|---|---|
| **BR-77: OTP expiry** | A login or trip-start OTP expires after an admin-configured window (default 5 minutes). |
| **BR-78: Maximum OTP attempts** | An OTP allows a limited number of verification attempts (default 5) before a new OTP must be requested. |
| **BR-79: OTP resend cooldown** | OTP resend requests are rate-limited by a cooldown period to prevent SMS-bombing abuse. |
| **BR-80: Trip-start OTP gate** | Where trip-start OTP verification is enabled for a zone, a ride cannot transition to Ride Started (BR-56) without a verified OTP match. |
| **BR-81: Verified phone required for account use** | Every rider/driver account requires a verified phone number before first use. |
| **BR-82: Token lifecycle deferred to Security docs** | Session and token lifetimes (JWT expiry, refresh rotation) are governed by [07_Security/JWT.md](../07_Security/JWT.md) and [07_Security/RefreshTokens.md](../07_Security/RefreshTokens.md), not restated here. |

## Cancellation Rules

| Rule | Detail |
|---|---|
| **BR-83: Fee schedule tied to grace window** | Customer-initiated cancellations are fee-free within the grace window (BR-17) and fee-liable per an admin-configured schedule after it. |
| **BR-84: Driver cancellations never charge the rider** | A driver-initiated cancellation after acceptance is logged against the driver's reliability record (see BR-89) and is never charged to the rider. |
| **BR-85: No-driver-found is a fee-free system cancellation** | A system cancellation triggered by no driver being found within the configured search window is fee-free and must notify the rider with a clear reason. |
| **BR-86: Network-timeout cancellations are retried, not charged** | A cancellation caused by a connectivity timeout during confirmation is retried automatically before being treated as rider- or system-initiated, and is never charged. |
| **BR-87: Payment-authorization failure is a distinct cancellation reason** | A ride that fails at payment authorization is cancelled fee-free, tracked separately from a rider no-show. |
| **BR-88: Every cancellation records a reason code** | Every cancellation, regardless of initiator, is tagged with a reason code (rider, driver, system/no-driver-found, timeout, payment-failed). |
| **BR-89: Repeated driver cancellations trigger review** | A driver whose cancellation rate exceeds an admin-configured threshold is flagged for manual review (see Rating, Review & Suspension Rules). |

## Dynamic Pricing Rules

| Rule | Detail |
|---|---|
| **BR-90: Bounded dynamic signals** | Dynamic pricing signals (traffic, weather, local events, rush hour, airport/transit-hub queueing, holidays) may influence the price multiplier, but the resulting fare must still respect the bounds set in BR-4. |
| **BR-91: Adjustments must be explainable** | Every fare influenced by dynamic pricing records which signal(s) triggered the adjustment, for audit and rider-facing transparency. |
| **BR-92: No dynamic pricing on fixed-fare routes** | Dynamic pricing never applies to fixed-fare tourist-corridor routes (BR-5). |
| **BR-93: Signals combine, never stack unbounded** | Multiple simultaneous dynamic-pricing signals combine per an admin-defined formula with an overall cap — never additively/multiplicatively without a ceiling. |
| **BR-94: No retroactive adjustment** | A dynamic-pricing change applies only to fares quoted after the change; an already-confirmed fare (BR-3) is never retroactively adjusted. |

## Notification Rules

| Rule | Detail |
|---|---|
| **BR-95: Ride-state push notifications** | Ride-state transitions (accepted, arriving, started, completed, cancelled) trigger a push notification to the affected rider and driver. |
| **BR-96: Payment-failure notification** | A failed payment triggers an immediate push notification with the failure reason and next steps. |
| **BR-97: SOS fans out across channels simultaneously** | An SOS trigger (BR-13) fans out across push, SMS, and configured emergency contacts at the same time — never sequentially. |
| **BR-98: Notifications never block the underlying flow** | A notification delivery failure must never block or delay the ride/payment flow it describes. |
| **BR-99: Transactional notifications cannot be opted out of** | Marketing/promotional notifications respect user opt-in preference; transactional and safety notifications (ride status, SOS) cannot be disabled by the user. |

## Chat Rules (Future — not in V1 scope, see [ProjectScope.md](../00_Project_Overview/ProjectScope.md))

| Rule | Detail |
|---|---|
| **BR-100: Chat is scoped to the active trip** | In-app chat between rider and driver is available only from acceptance through completion of the specific trip. |
| **BR-101: Chat history retention follows the data-retention schedule** | Chat history is retained per Data Retention Rules and is accessible for dispute resolution. |
| **BR-102: Contact details stay masked until trip completion** | Rider and driver phone numbers remain masked in chat/call features unless both parties have completed the trip. |
| **BR-103: Automated moderation flags, doesn't auto-block** | Automated profanity/abuse detection, where implemented, flags messages for review rather than auto-blocking, to avoid disrupting an active trip. |

## Referral Rules (Future — not in V1 scope, see [ProjectScope.md](../00_Project_Overview/ProjectScope.md))

| Rule | Detail |
|---|---|
| **BR-104: Activation requires a completed first ride** | A referral reward activates only after the referred user completes their first ride — signup alone is not sufficient. |
| **BR-105: No self-referrals** | A referrer and referee resolving to the same identity, payment instrument, or device are not eligible for a referral reward. |
| **BR-106: Device-fingerprint deduplication** | Referral eligibility checks include device-fingerprint deduplication to prevent multi-account referral abuse. |
| **BR-107: Referral rewards expire** | An unclaimed referral reward expires per an admin-configured window rather than carrying forward indefinitely. |

## Account Management Rules

| Rule | Detail |
|---|---|
| **BR-108: Bounded concurrent sessions** | An account may be simultaneously active on a limited number of devices (admin-configured); exceeding it forces re-authentication on the oldest session. |
| **BR-109: Credential complexity policy** | Where a password/PIN is used, it must meet the platform's minimum complexity policy. |
| **BR-110: Lockout after failed attempts** | An account is temporarily locked after a configured number of consecutive failed login attempts. |
| **BR-111: Phone number uniqueness** | A phone number maps to exactly one active account; re-registration with an existing number requires ownership re-verification, not silent overwrite. |
| **BR-112: Deletion requests honored within legal limits** | Account deletion requests are honored within the legally required timeframe, net of any active dispute or regulatory hold (see Data Retention Rules, BR-34). |
| **BR-113: Reactivation requires re-verification** | A deactivated account can be reactivated only through re-verification — never silently reinstated by a bare login attempt. |

## Data Privacy Rules

> Full implementation — DPDP Act 2023, RBI localization, the crypto-shred resolution of erasure-vs-immutability, and the concrete retention schedule — is in [../07_Security/DataGovernance.md](../07_Security/DataGovernance.md).

| Rule | Detail |
|---|---|
| **BR-114: Deletion subject to retention holds** | A user may request deletion of their account and personal data; the request is honored subject to BR-112 and any legal retention holds under BR-34. |
| **BR-115: PII masking by default** | Personally identifiable information (phone, ID documents, exact home address) is masked in any non-essential internal view or export. |
| **BR-116: Documents encrypted at rest** | Identity and vehicle documents are stored encrypted at rest (see [07_Security/Encryption.md](../07_Security/Encryption.md)). |
| **BR-117: Bounded operational log retention** | Operational logs containing PII follow a bounded retention period distinct from the audit-trail retention in BR-34. |
| **BR-118: Data export on request** | A user may request an export of their own data in a portable format within an admin-configured SLA. |

## Admin Operations Rules

| Rule | Detail |
|---|---|
| **BR-119: No direct database edits in production** | Production data changes go through application-level admin tooling; direct database edits that bypass the audit trail are not a supported operational path. |
| **BR-120: Sensitive admin actions are logged** | Every admin action that changes pricing, commission, fare floors, or account status is logged with the acting admin's identity and timestamp. |
| **BR-121: Permission/role-based admin access** | Admin console access is permission- and role-based (see [07_Security/RBAC.md](../07_Security/RBAC.md)); shared admin credentials are not permitted. |
| **BR-122: Maker-checker for high-impact changes** | Fare-floor edits, commission-rate overrides, and manual payouts require maker-checker (two-person) approval. |

## Analytics Rules

| Rule | Detail |
|---|---|
| **BR-123: Every completed ride emits an analytics event** | A completed ride generates an analytics event capturing trip, pricing, and zone metadata. |
| **BR-124: Cancellations tracked as a distinct category** | Cancelled and no-show trips are tracked as their own analytics category, not discarded or merged with completed trips. |
| **BR-125: No PII in default exports** | Analytics exports and dashboards exclude PII by default; re-identification requires elevated, logged access (see Data Privacy Rules). |
| **BR-126: Analytics is read-only with respect to live decisions** | Analytics and reporting pipelines consume ride/pricing data read-only — they never feed back into live fare or dispatch decisions without an explicit, reviewed change. |

## Disaster Recovery Rules

| Rule | Detail |
|---|---|
| **BR-127: Backup schedule deferred to Operations docs** | Production data backup schedule and locations are defined in [13_Operations/DisasterRecovery.md](../13_Operations/DisasterRecovery.md); not duplicated here. |
| **BR-128: Restore procedures must be tested** | A documented, periodically tested restore procedure must exist for every backed-up datastore. |
| **BR-129: RTO/RPO defined centrally** | The business-agreed Recovery Time Objective (RTO) and Recovery Point Objective (RPO), defined in [13_Operations/DisasterRecovery.md](../13_Operations/DisasterRecovery.md), apply to all customer-facing services. |
| **BR-130: Safety-critical paths get the tightest targets** | SOS and active-trip state have the tightest RTO/RPO of any subsystem. |

## Security Rules

| Rule | Detail |
|---|---|
| **BR-131: Token lifetimes per Security docs** | Access- and refresh-token lifetimes follow [07_Security/JWT.md](../07_Security/JWT.md) and [07_Security/RefreshTokens.md](../07_Security/RefreshTokens.md) — durations are not restated here. |
| **BR-132: Re-authentication for sensitive actions** | Idle sessions time out per platform policy; sensitive actions (payment method changes, payouts) require re-authentication after expiry. |
| **BR-133: Rate limiting and throttling** | Public APIs are rate-limited and throttled per [07_Security/OWASP.md](../07_Security/OWASP.md) to prevent abuse. |
| **BR-134: Encryption requirements** | Data in transit and at rest follows [07_Security/Encryption.md](../07_Security/Encryption.md); no service may downgrade this for convenience. |
| **BR-135: This section is a pointer, not the spec** | Business rules here reference security policy; the authoritative specification lives in [07_Security](../07_Security/). |

## AI & Automation Rules (Future)

| Rule | Detail |
|---|---|
| **BR-136: AI output is advisory until explicitly promoted** | Any AI/ML-driven suggestion (pricing, dispatch, fraud scoring) is advisory to a human or a deterministic rule until explicitly approved for autonomous action. |
| **BR-137: AI cannot override core safety/pricing rules** | AI/ML components must never directly set or override a rider-facing fare (BR-1–BR-5) or approve/reject a driver (BR-11) without a human or deterministic-rule checkpoint. |
| **BR-138: AI actions must be auditable** | Any AI-driven recommendation acted upon is logged with enough context (inputs, model/version, output) to be auditable after the fact. |

## How These Rules Affect the Software

These aren't just documents — they map directly onto system behavior. This is a representative sample, not exhaustive; each numbered rule ultimately traces to a specific service or screen.

| Business Rule | Software Impact |
|---|---|
| BR-1: Upfront fare display | Fare calculation must complete and render before the booking-confirm action is enabled. |
| BR-2: Fare floor enforcement | Pricing service validates against the zone fare floor before returning a quote. |
| BR-3: No post-confirmation repricing | The ride record stores the locked fare; no service may mutate it post-confirmation except the explicit route-change flow. |
| BR-4: Bounded seasonal/weekend adjustment | Pricing service enforces admin-configured multiplier bounds — no unbounded surge multiplier is possible. |
| BR-5: Fixed-fare tourist routes | Pricing service looks up a flat-fare table for matched routes instead of running the standard fare calculation. |
| BR-6: Cash always supported | Payment module always exposes "Cash" as a selectable method; it cannot be feature-flagged off. |
| BR-7: Commission applies regardless of payment method | Settlement service computes commission on every completed trip, cash or digital, and tracks cash commission as a receivable. |
| BR-8: Driver payout reconciliation | The payout job checks outstanding cash-commission receivables before releasing a driver payout. |
| BR-11: Driver verification before activation | Driver status remains `Pending`; the dispatch service excludes unverified drivers from matching. |
| BR-13: SOS availability | The mobile app renders SOS on the active-trip screen unconditionally; alerts queue locally when offline and flush on reconnect. |
| BR-14: Trip audit trail | Every trip event (route, timestamps, IDs, fare) is persisted to an immutable audit store. |
| BR-16: Driver acceptance timeout | Dispatch service runs a timer per offer and re-dispatches automatically on expiry. |
| BR-19: Nearest-eligible-driver first | Matching service ranks eligible drivers by distance before offering a ride. |
| BR-22: No unbounded negative wallet balance | Wallet service blocks a driver from going online once their balance crosses the configured negative limit. |
| BR-24: Coupon eligibility enforced server-side | Checkout service revalidates coupon rules at confirmation time regardless of client-side display. |
| BR-29: GPS-fare consistency check | A post-trip reconciliation job compares fare to GPS-derived distance and flags outliers before payout. |
| BR-56: Defined ride state machine | The ride service enforces a fixed state enum with validated transitions; no write path can set an out-of-model status. |
| BR-62: One active ride per driver | The matching service excludes a driver from offers while they hold a non-terminal-state ride. |
| BR-67: Expired insurance forces offline | A scheduled job checks vehicle document expiry and force-toggles the linked driver offline on lapse. |
| BR-77: OTP expiry / BR-78: Max attempts | The OTP service enforces expiry and attempt-count limits server-side, independent of client retry behavior. |
| BR-90: Bounded dynamic signals | The pricing service clamps the dynamic multiplier to the BR-4 bounds regardless of how many signals fire. |
| BR-119: No direct database edits | Production datastores are not directly reachable by admins; all mutations route through audited admin-service endpoints. |

## Rule Ownership & Change Process

Business rules in this document are owned jointly by Business and Product. A rule change affecting pricing, commission, wallet, dynamic pricing, or promotions (BR-1 through BR-10, BR-22 through BR-26, BR-30, BR-31, BR-35 through BR-39, BR-48 through BR-51, BR-90 through BR-94) requires Business sign-off before implementation. Safety, regulatory, fraud, data-privacy, and retention rules (BR-13 through BR-15, BR-27 through BR-29, BR-34, BR-43 through BR-47, BR-89, BR-114 through BR-118, BR-136 through BR-138) cannot be relaxed without Business + Legal sign-off.
