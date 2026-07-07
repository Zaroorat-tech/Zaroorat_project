# Business-Rule Traceability Matrix

> Status: Authored 2026-07-03 — Architecture Review Board remediation artifact
> Owner (proposed): Product + Engineering jointly, reviewed at every phase gate.

## Why this document exists

The pre-development review found that [BusinessRules.md](BusinessRules.md) defines **138 rules across 32 categories**, but only three categories (Chat, Referral, AI) were marked Future — while the persistence and API layers ([05_Database/Schema.md](../05_Database/Schema.md), [06_APIs/](../06_APIs/)) silently implemented only a subset. Three "sources of scope truth" disagreed: `BusinessRules.md`, `FeatureList.md`/`ProjectScope.md`, and `Schema.md`.

This matrix is now the **authoritative scope reconciliation**. Every rule maps to:

- a **Phase decision** — `V1` (Srinagar MVP, launch-blocking or launch-window), `P2` (Phase 2/3), or `Future` (post–Year 1), and
- an **implementing artifact** — the table/endpoint/service that satisfies it, or `—` if intentionally deferred.

Where the review found a V1 rule with no implementing artifact, this doc records the **decision taken to close it** (📌) and the artifact added. All schema additions referenced here are now in [05_Database/Schema.md](../05_Database/Schema.md) (updated 2026-07-03).

## Decision principles applied (senior-engineer rationale)

1. **You cannot run a ride-hailing platform without spatial primitives.** Zones (geometry), driver location ingestion, and vehicle-as-entity are therefore V1 launch-blocking, not deferrable — regardless of city size. These were the largest gaps and are now modelled.
2. **Money-affecting correctness is non-negotiable at V1.** Transactional outbox, refunds, payment-event idempotency, and maker-checker on financial config are V1 — a single lost `RideCompleted` event or double-captured payment is a worse failure than any feature delay.
3. **Safety rules are V1 by definition** (they require Business+Legal sign-off to relax). SOS fan-out, emergency contacts, trip-start OTP gating, disputes.
4. **Growth-loop features are genuinely deferrable.** Coupons/promotions, driver incentives/bonuses, and signal-based dynamic pricing add revenue but are not needed to complete a trip. These are explicitly moved to **P2** and marked Future-until-then, matching how `FeatureList.md` already excludes "loyalty/rewards."
5. **Advanced fraud tooling is deferrable; basic integrity is not.** BR-29 (GPS-fare consistency) and BR-44 (duplicate-account via device fingerprint capture) are V1; device-reputation/VPN/root/mock-location scoring (BR-43/45/46/47) is P2 — but the **data capture** (device fingerprint) lands in V1 so P2 has history to score against.

---

## Matrix

Legend — **Phase:** V1 / P2 / Future · **Status:** ✅ already covered before review · 📌 gap found → **now fixed** in this remediation · ❌ deferred (no artifact by design)

### Pricing & Fare (BR-1–BR-5)
| BR | Rule | Phase | Implementing artifact | Status |
|---|---|---|---|---|
| BR-1 | Upfront fare display | V1 | `POST /rides/estimate` (RideAPI) | ✅ |
| BR-2 | Fare-floor enforcement | V1 | pricing-service pipeline; `zone_rate_configs.fare_floor` | ✅ |
| BR-3 | No post-confirmation repricing | V1 | `fares.final_amount` immutable + DB trigger | ✅ |
| BR-4 | Bounded seasonal/weekend adjustment | V1 | `zone_rate_configs.*_adjustment_max_pct` | ✅ |
| BR-5 | Fixed-fare tourist routes | V1 (P3 launch) | `fixed_fare_routes` + `geofenced_routes` | ✅/📌 |

### Payment (BR-6–BR-8)
| BR | Rule | Phase | Artifact | Status |
|---|---|---|---|---|
| BR-6 | Cash always supported | V1 | `payments.method='cash'`, `/payments/{id}/cash/confirm` | ✅ |
| BR-7 | Commission regardless of method | V1 | `commission_ledger_entries`, `cash_receivables` | ✅ |
| BR-8 | Payout reconciliation | V1 | `payout_runs`, Payout Run job | ✅ |

### Union & Driver (BR-9–BR-12)
| BR | Rule | Phase | Artifact | Status |
|---|---|---|---|---|
| BR-9 | Union agreement gates fare floor | V1 | `union_agreements.fare_floor_authorized` (ADR-006) | ✅ |
| BR-10 | Commission rate tied to agreement | V1 | `commission_ledger_entries.commission_rate` snapshot | ✅ |
| BR-11 | Verification before activation | V1 | `driver_accounts.status`, eligibility check | ✅ |
| BR-12 | Union-affiliation attribution | V1 | `driver_union_attributions` | ✅ |

### Safety (BR-13–BR-14)
| BR | Rule | Phase | Artifact | Status |
|---|---|---|---|---|
| BR-13 | SOS availability (offline-queued) | V1 | `sos_events`, `POST /sos` | ✅ |
| BR-14 | Trip audit trail | V1 | `ride_state_transitions`, audit-trail API | ✅ |

### Regulatory (BR-15)
| BR-15 | Regional compliance launch gate | V1 | Operational gate (BusinessWorkflow); no schema | ✅ |

### Ride & Cancellation windows (BR-16–BR-18)
| BR | Rule | Phase | Artifact | Status |
|---|---|---|---|---|
| BR-16 | Driver acceptance timeout | V1 | `ride_offers.expires_at` + Match Timeout job | 📌 |
| BR-17 | Rider free-cancellation grace window | V1 | `ride_cancellations` + zone-config grace | 📌 |
| BR-18 | No-show handling & fee | V1 | `ride_cancellations.no_show`, `no_show_fee_amount` | 📌 |

### Matching & Dispatch (BR-19–BR-21)
| BR | Rule | Phase | Artifact | Status |
|---|---|---|---|---|
| BR-19 | Nearest-eligible-first | V1 | dispatch engine + Redis GEO (`driver_last_locations`) | 📌 |
| BR-20 | Re-dispatch on decline/timeout | V1 | `ride_offers` state machine | 📌 |
| BR-21 | Union-zone dispatch priority/rotation | P2 | `union_agreements` + dispatch policy | ❌→P2 |

### Wallet & Settlement (BR-22–BR-23, BR-48–BR-51)
| BR | Rule | Phase | Artifact | Status |
|---|---|---|---|---|
| BR-22 | No unbounded negative balance | V1 | Payout/eligibility check on driver balance | ✅ |
| BR-23 | Settlement cadence | V1 | Payout Run job | ✅ |
| BR-48 | Payout wallet balance cap | V1 | Payout Run forced-settlement rule | ✅ |
| BR-49 | Refunds to original method | V1 | `refunds` table | 📌 |
| BR-50 | Promotions apply at fare time | P2 | (with coupons) | ❌→P2 |
| BR-51 | Payout ledger immutable | V1 | `commission_ledger_entries` append-only | ✅ |

### Coupon & Promotion (BR-24–BR-25) — **DECISION: deferred to P2**
| BR-24 | Coupon eligibility server-side | P2 | `coupons`, `coupon_redemptions` | ❌→P2 |
| BR-25 | Promotions cannot violate fare floor | P2 | pricing guard (with coupons) | ❌→P2 |

### Driver Incentives (BR-26, BR-35–BR-39) — **DECISION: deferred to P2**
| BR-26 | Incentive tied to verified completion | P2 | `driver_incentives` | ❌→P2 |
| BR-35–38 | Daily/weekly/quest/peak bonuses | P2 | `driver_incentives`, `incentive_rules` | ❌→P2 |
| BR-39 | Referral bonus | Future | (with Referral category) | ❌ Future |

### Rating, Review & Suspension (BR-27–BR-28, BR-40–BR-42)
| BR | Rule | Phase | Artifact | Status |
|---|---|---|---|---|
| BR-27 | Rating-threshold review | V1 | `driver_rating_summary` + review flag | 📌 |
| BR-28 | Suspension requires reason | V1 | `account_status_changes` | 📌 |
| BR-40 | One rating per trip per side | V1 | `ratings` UNIQUE(ride_id, rated_by) | 📌 |
| BR-41 | Ratings immutable | V1 | `ratings` append-only | ✅ |
| BR-42 | Rating submission window | V1 | app rule + `ratings.created_at` check | ✅ |

### Fraud Prevention (BR-29–BR-30, BR-43–BR-47)
| BR | Rule | Phase | Artifact | Status |
|---|---|---|---|---|
| BR-29 | GPS-fare consistency check | V1 | reconciliation job vs. `ride_gps_traces` | 📌 |
| BR-30 | Promo abuse rate-limit | P2 | (with coupons) | ❌→P2 |
| BR-44 | Duplicate-account detection | V1 (capture) | `sessions.device_fingerprint`, `fraud_flags` | 📌 |
| BR-43,45,46,47 | Mock-GPS/VPN/root/in-trip spoof scoring | P2 | `fraud_flags` (scoring engine P2) | ❌→P2 |

### Refund (BR-31)
| BR-31 | Refund only on resolved dispute/error | V1 | `refunds` (links `disputes`) | 📌 |

### Support & SLA (BR-32–BR-33, BR-52–BR-55)
| BR | Rule | Phase | Artifact | Status |
|---|---|---|---|---|
| BR-32 | First-response SLA | V1 | `support_tickets.sla_due_at` | 📌 |
| BR-33 | Safety disputes expedited | V1 | `support_tickets.priority='safety'` | 📌 |
| BR-52 | Ticket state model | V1 | `support_tickets.status` | 📌 |
| BR-53 | Escalation matrix | V1 | escalation job on `sla_due_at` | 📌 |
| BR-54 | Priority levels | V1 | `support_tickets.priority` | 📌 |
| BR-55 | Single ticket owner, logged reassignment | V1 | `support_tickets.owner_admin_id`, `ticket_events` | 📌 |

### Data Retention (BR-34)
| BR-34 | Minimum audit/dispute retention | V1 | retention policy (BackupStrategy) + partition archive | ✅ |

### Ride Lifecycle (BR-56–BR-61)
| BR-56 | Defined state machine | V1 | `rides.status` enum | ✅ |
| BR-57 | Sequential transitions only | V1 | ride-service state machine | ✅ |
| BR-58 | No restart after completion | V1 | state machine | ✅ |
| BR-59 | Completed rides archived not deleted | V1 | partition archive | ✅ |
| BR-60 | One active ride per rider | V1 | partial unique index on active status | 📌 |
| BR-61 | Immutable core trip identity | V1 | `rides` + `ride_state_transitions` | ✅ |

### Driver Availability (BR-62–BR-66)
| BR-62 | One active ride per driver | V1 | partial unique index (driver_id, active) | 📌 |
| BR-63 | Offline excluded from matching | V1 | dispatch eligibility | ✅ |
| BR-64 | Location ping frequency | V1 | `POST /drivers/location`, location-service | 📌 |
| BR-65 | Auto-offline on missed pings | V1 | `driver_last_locations.updated_at` + sweeper | 📌 |
| BR-66 | Going online requires good standing | V1 | eligibility check (driver + vehicle) | 📌 |

### Vehicle (BR-67–BR-71) — **DECISION: vehicle promoted to first-class entity**
| BR-67 | Expired insurance forces offline | V1 | `vehicles.insurance_expiry` + expiry job | 📌 |
| BR-68 | Expired RC blocks acceptance | V1 | `vehicles.registration_expiry` | 📌 |
| BR-69 | Vehicle category matches booking | V1 | `vehicles.ride_type` vs `rides.ride_type` | 📌 |
| BR-70 | One driver session per vehicle | V1 | `vehicles.active_session_id` uniqueness | 📌 |
| BR-71 | Vehicle verification gate | V1 | `vehicles.verification_status` | 📌 |

### Location & Zones (BR-72–BR-76) — **DECISION: `zones` becomes a real entity with geometry**
| BR-72 | Pickup must be in supported zone | V1 | `zones.boundary` (PostGIS) point-in-polygon | 📌 |
| BR-73 | Destination bounded by service area | V1 | `zones.boundary` | 📌 |
| BR-74 | GPS accuracy threshold before start | V1 | app rule + `rides` start guard | 📌 |
| BR-75 | Zone boundaries admin-configured/versioned | V1 | `zones` (versioned) | 📌 |
| BR-76 | Tourist routes geofenced | V1 (P3) | `geofenced_routes` | 📌 |

### Authentication & OTP (BR-77–BR-82)
| BR-77 | OTP expiry | V1 | `otp_requests.expires_at` | ✅ |
| BR-78 | Max OTP attempts | V1 | `otp_requests.attempt_count` | ✅ |
| BR-79 | OTP resend cooldown | V1 | gateway rate-limit | ✅ |
| BR-80 | Trip-start OTP gate | V1 | `rides.trip_start_otp_hash` + zone flag | 📌 |
| BR-81 | Verified phone required | V1 | `users` | ✅ |
| BR-82 | Token lifecycle → Security docs | V1 | JWT/RefreshTokens | ✅ |

### Cancellation (BR-83–BR-89)
| BR-83 | Fee schedule tied to grace window | V1 | `ride_cancellations.fee_amount` | 📌 |
| BR-84 | Driver cancel never charges rider | V1 | `ride_cancellations.initiated_by` | 📌 |
| BR-85 | No-driver-found fee-free | V1 | `cancellation_reason='no_driver_found'` | ✅ |
| BR-86 | Network-timeout retried not charged | V1 | idempotency + reason code | ✅ |
| BR-87 | Payment-auth failure distinct reason | V1 | `cancellation_reason='payment_failed'` | ✅ |
| BR-88 | Every cancellation has reason code | V1 | `rides.cancellation_reason` | ✅ |
| BR-89 | Repeated driver cancellations reviewed | V1 | `driver_reliability` counter | 📌 |

### Dynamic Pricing (BR-90–BR-94) — **DECISION: signal-based pricing deferred to P2; V1 keeps only bounded seasonal/weekend**
| BR-90 | Bounded dynamic signals | P2 | `pricing_signals`, `signal_multipliers` | ❌→P2 |
| BR-91 | Adjustments explainable | P2 | `fares.applied_signals` (jsonb) | ❌→P2 |
| BR-92 | No dynamic on fixed-fare | P2 | pricing guard | ❌→P2 |
| BR-93 | Signals combine with ceiling | P2 | pricing formula | ❌→P2 |
| BR-94 | No retroactive adjustment | V1 | already true via BR-3 | ✅ |

> **Note:** `PricingModel.md` "deliberately does not do uncapped surge" is retained. What moves to P2 is the *signal-driven bounded* adjustment (traffic/weather/event/holiday). V1 ships seasonal + weekend only — which the schema already models. This removes the ambiguity the review flagged.

### Notification (BR-95–BR-99)
| BR-95 | Ride-state push | V1 | notification-service events | ✅ |
| BR-96 | Payment-failure push | V1 | `PaymentFailed` consumer | ✅ |
| BR-97 | SOS fans out simultaneously | V1 | `SOSTriggered` + `emergency_contacts` | 📌 |
| BR-98 | Notifications never block flow | V1 | event-driven design | ✅ |
| BR-99 | Transactional/safety not opt-out | V1 | `notification_preferences` scope | ✅ |

### Chat (BR-100–BR-103) — Future
| BR-100–103 | In-trip chat, masking, moderation | Future | — | ❌ Future |

### Referral (BR-104–BR-107) — Future
| BR-104–107 | Referral activation/dedup/expiry | Future | — | ❌ Future |

### Account Management (BR-108–BR-113)
| BR-108 | Bounded concurrent sessions | V1 | `sessions` cap + oldest-evict | 📌 |
| BR-109 | Credential complexity (if PIN used) | V1 | app policy (OTP-primary, so N/A mostly) | ✅ |
| BR-110 | Lockout after failed attempts | V1 | `users.failed_login_count`, `locked_until` | 📌 |
| BR-111 | Phone uniqueness | V1 | `users.phone_number` unique | ✅ |
| BR-112 | Deletion within legal limits | V1 | `data_subject_requests` | 📌 |
| BR-113 | Reactivation requires re-verification | V1 | `account_status_changes` | 📌 |

### Data Privacy (BR-114–BR-118)
| BR-114 | Deletion subject to holds | V1 | `data_subject_requests` + crypto-shred | 📌 |
| BR-115 | PII masking by default | V1 | app/view layer + `users` PII encryption | ✅ |
| BR-116 | Documents encrypted at rest | V1 | Encryption.md + `driver_documents` | ✅ |
| BR-117 | Bounded operational log retention | V1 | logging retention policy | ✅ |
| BR-118 | Data export on request | P2 | `data_subject_requests.type='export'` | ❌→P2 |

### Admin Operations (BR-119–BR-122)
| BR-119 | No direct DB edits | V1 | ops policy + admin-gateway only | ✅ |
| BR-120 | Sensitive admin actions logged | V1 | `admin_audit_log` | 📌 |
| BR-121 | Role-based admin access | V1 | RBAC | ✅ |
| BR-122 | Maker-checker for high-impact changes | V1 | `approval_requests` (two-person) | 📌 |

### Analytics (BR-123–BR-126) — **DECISION: read-model KPIs V1; warehouse P2**
| BR-123 | Completed ride emits analytics event | V1 | `RideCompleted` → admin-gateway read model | ✅ |
| BR-124 | Cancellations tracked distinctly | V1 | analytics read model | ✅ |
| BR-125 | No PII in default exports | V1 | analytics access policy | ✅ |
| BR-126 | Analytics read-only vs live decisions | V1 | pipeline isolation | ✅ |
| — | Dedicated analytics warehouse | P2 | (stream → columnar store) | ❌→P2 |

### Disaster Recovery (BR-127–BR-130)
| BR-127–130 | Backup/restore/RTO-RPO/safety-tightest | V1 | DisasterRecovery.md, BackupStrategy.md | ✅ |

### Security (BR-131–BR-135)
| BR-131–135 | Token lifetimes, re-auth, rate-limit, encryption | V1 | 07_Security/* | ✅ |

### AI & Automation (BR-136–BR-138) — Future
| BR-136–138 | Advisory-only, no override, auditable | Future | — | ❌ Future |

---

## Summary of decisions

| Bucket | Count | Rules |
|---|---|---|
| **V1 — already covered** | 61 | (marked ✅) |
| **V1 — gap found, now fixed** (📌) | 44 | New tables/services added in Schema.md 2026-07-03 |
| **Deferred to P2** (explicit) | 22 | Coupons/promotions, driver incentives, signal-based dynamic pricing, advanced fraud scoring, union-zone dispatch rotation, data export, analytics warehouse |
| **Future** (post–Year 1) | 11 | Chat, Referral, AI & Automation |

## New V1 artifacts created to close the 📌 gaps

Added to [05_Database/Schema.md](../05_Database/Schema.md) and supporting docs on 2026-07-03:

- **geography-service (new):** `zones` (PostGIS boundary, versioned), `geofenced_routes`
- **location-service (new):** `driver_last_locations` (+ Redis GEO hot store), location ingest endpoint
- **driver-service:** `vehicles` (first-class), `driver_rating_summary`, `driver_reliability`
- **ride-service:** `ride_offers` (dispatch/locking), `ride_cancellations`, `ride_gps_traces`, `rides.vehicle_id`/`trip_start_otp_hash`, `outbox`
- **payments-service:** `refunds`, `payment_events`, `outbox`
- **support-service (new):** `support_tickets`, `ticket_events`, `disputes`
- **notification-service:** `device_tokens`, `notification_preferences`
- **identity-service:** `emergency_contacts`, `account_status_changes`, `data_subject_requests`, session `device_fingerprint`, `users` lockout fields
- **admin-service (new small store):** `approval_requests` (maker-checker), `admin_audit_log`
- **fraud (V1 capture, P2 scoring):** `fraud_flags`
- **outbox** in every event-publishing service (ride, payments, driver, partner, safety)

Every 📌 above is now traceable to a concrete artifact. P2/Future rows are deliberately left with `—` so scope is explicit rather than silently missing.
