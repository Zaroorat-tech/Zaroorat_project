# Data Governance & Privacy

> Status: Authored 2026-07-03 — Architecture Review Board remediation (previously a Missing Document)
> Owner (proposed): Engineering + Legal jointly; a named Data Protection / Grievance Officer is required before Phase 1 launch (BR-15).

Consolidates the data-protection posture that was previously scattered across [BusinessRules.md](../01_Business/BusinessRules.md) (Data Privacy / Retention rules), [Encryption.md](Encryption.md), [PCI.md](PCI.md), and [AuditLogs.md](AuditLogs.md) — and closes the review finding that **DPDP Act 2023 and RBI payment-data localization were never named**, and that erasure rights (BR-112/114/118) conflicted with append-only immutability with no stated resolution.

## 1. Regulatory Landscape (named explicitly)

| Regulation | Applies to Zaroorat because… | Key obligations |
|---|---|---|
| **Digital Personal Data Protection Act, 2023 (DPDP)** | Zaroorat is a *Data Fiduciary* processing personal data of riders/drivers in India | Lawful consent, purpose limitation, data-subject rights (access/correction/erasure), breach notification to the Data Protection Board + affected principals, a Grievance Officer |
| **RBI Payment-Data Storage (2018 circular)** | Zaroorat processes UPI payments | Payment data must be stored **only in India** (end-to-end transaction data localized) |
| **IT Act 2000 + SPDI Rules** | Handles sensitive personal data (financial, potentially ID docs) | Reasonable security practices (ISO 27001-aligned, see [ISO27001.md](ISO27001.md)) |
| **Consumer Protection Act / fare disclosure** | Consumer-facing fares & refunds | Transparent pricing (BR-1), refund fairness (BR-31) |
| **J&K transport / ride-hailing regulation** | Operating permit precondition (BR-15) | Zone-level compliance gate before launch |

**Card data (PCI DSS):** out of scope by design — UPI-only, no raw card data stored (see [PCI.md](PCI.md)).

## 2. Data Classification

Drives which controls apply to what. Every column/store maps to exactly one tier.

| Tier | Examples | Controls |
|---|---|---|
| **T1 — Sensitive PII** | Phone number, name, ID/vehicle documents, emergency contacts, precise home/saved locations | Field-level AES-256 + blind index for lookup ([Encryption.md](Encryption.md)); masked by default (BR-115); crypto-shreddable (§5) |
| **T2 — Financial** | `payments`, `commission_ledger_entries`, `cash_receivables`, `payout_runs`, `refunds` | India-only residency (§4); append-only; 8-year retention (§6); RBAC-restricted |
| **T3 — Location** | `driver_last_locations`, `ride_gps_traces`, ride pickup/dropoff | Special handling (§7); short retention for ambient pings; per-ride trace retained for dispute window only |
| **T4 — Safety** | `sos_events`, `trip_share_sessions` | Tightest RTO/RPO (BR-130); never suppressible; retained per audit window |
| **T5 — Operational (non-PII)** | `zone_rate_configs`, `fixed_fare_routes`, event/analytics aggregates | DB-level encryption only; standard retention |

## 3. Consent & Purpose Limitation

- Consent is captured at registration (rider/driver) with a versioned consent record; **purpose-scoped** — location is collected *for dispatch and live tracking*, not resold or repurposed (BR-126 analytics is read-only and PII-stripped).
- A `consent_records` table (identity_service) stores `user_id, consent_version, granted_at, withdrawn_at` — **added to the V1 backlog** alongside `data_subject_requests`. Withdrawal of non-essential consent (e.g., marketing) must not break safety/transactional processing (BR-99).
- Transactional/safety processing (ride status, SOS) is performed under *legitimate use / contract necessity*, not opt-in consent, so it cannot be withdrawn while a trip is active.

## 4. Data Residency & Cross-Border

- **Primary region: `ap-south-1` (Mumbai)** — all T1/T2/T3/T4 data resides in India (DPDP + RBI).
- **DR secondary region MUST also be an Indian region** (e.g., a second Indian AZ/region), correcting the review finding that [DisasterRecovery.md](../13_Operations/DisasterRecovery.md)'s "farther secondary region" could land T2 payment data outside India in violation of RBI. Cross-region snapshots of T2 data may not leave India.
- Third-party processors (payment gateway, SMS/OTP, maps, push) are **data processors**; each requires a data-processing agreement, India-storage confirmation for any T1/T2 data they touch, and appears in the processor register (§9).

## 5. The Erasure-vs-Immutability Resolution (the review's open question)

DPDP grants erasure (BR-112/114); yet ledgers, audit trails, and SOS events are **append-only and legally retained**. These are reconciled as follows — this is the decision, not a deferral:

- **Crypto-shredding for T1 PII:** each data subject's PII is encrypted with a per-subject data key (enveloped under KMS). "Erasure" = destroy the per-subject key. Ciphertext remains in immutable rows (so ledger/audit integrity is preserved) but is permanently unrecoverable — satisfying erasure without deleting financial/audit history.
- **Tokenization in audit/analytics:** audit and analytics rows reference a subject **token**, not raw PII, so they survive erasure intact (BR-125).
- **Retention holds win:** an erasure request is honored **net of** active disputes and statutory retention (BR-34/BR-112) — the `data_subject_requests.legal_hold` flag blocks completion until the hold clears, then auto-completes.

## 6. Retention Schedule (concrete — was previously undefined)

| Data | Retention | Basis |
|---|---|---|
| Financial (T2: payments, ledger, payouts, refunds) | **8 years** | Indian tax/accounting + dispute window |
| Trip audit trail (`ride_state_transitions`, fares) | **3 years** min | BR-34, dispute/regulatory |
| Admin action audit log | **3 years** min | NFR-12, [AuditLogs.md](AuditLogs.md) |
| SOS / safety events | **3 years** min (tighter DR) | BR-130 |
| Per-ride GPS trace (`ride_gps_traces`) | **90 days** (then aggregate-only) | Dispute/fraud window (BR-29); minimize location retention |
| Ambient driver location (`driver_last_locations`/Redis GEO) | **Ephemeral** (last value only) | Not a history store by design |
| Operational logs containing PII | **30 days** | BR-117 |
| OTP requests | **Swept after expiry** | BR-77 housekeeping |
| Inactive account PII | Crypto-shred **N months** after deactivation (net holds) | Data minimization |

Retention is enforced via partition detach/archival ([PartitionStrategy.md](../05_Database/PartitionStrategy.md)) + scheduled purge jobs ([BackgroundJobs.md](../09_Backend/BackgroundJobs.md)); every purge is itself audit-logged.

## 7. Location Data — Special Handling

Location is the most privacy-sensitive continuous signal Zaroorat collects. Therefore:

- Ambient pings are **not** persisted as history — only the last-known value (Redis GEO + `driver_last_locations`). A driver's day-long movement track is never assembled from ambient data.
- The only durable location history is the **per-ride** `ride_gps_traces`, retained 90 days for fare-consistency/fraud (BR-29/BR-47) then reduced to a distance/route summary.
- Rider precise locations (saved home/work) are T1 and masked in all non-essential views (BR-115).
- Trip-share links (`trip_share_sessions`) are time-limited and token-scoped so a shared live location expires (BR-13 safety, but bounded exposure).

## 8. Data-Subject Rights → Implementation

| Right (DPDP) | Endpoint / mechanism | Rule |
|---|---|---|
| Access / portability | `data_subject_requests(type='export')` → portable export within SLA | BR-118 (P2) |
| Correction | Profile edit + support-mediated for verified fields | — |
| Erasure | `data_subject_requests(type='deletion')` → crypto-shred (§5) net holds | BR-112/BR-114 (V1) |
| Grievance | Named Grievance Officer + support ticket priority | BR-32/BR-33 |

## 9. Breach Notification & Processor Register

- **Breach process:** on suspected personal-data breach, [IncidentResponse.md](../13_Operations/IncidentResponse.md) escalates to the Data Protection Officer, who assesses DPDP notification duty (Data Protection Board + affected principals) within the statutory window. Secret-leak specifics per [Secrets.md](Secrets.md).
- **Processor register:** a maintained list of every third party that processes Zaroorat personal data (gateway, SMS, maps, push, background-check source), their data categories, residency, and DPA status — reviewed at each phase gate.

## 10. Review Cadence

Reviewed with [ThreatModel.md](ThreatModel.md) and [RiskAnalysis.md](../01_Business/RiskAnalysis.md) at every phase gate, and whenever DPDP implementing rules are notified (several DPDP operational details are pending government rules as of authoring — track and revisit).

## Related
- [Encryption.md](Encryption.md) · [PCI.md](PCI.md) · [AuditLogs.md](AuditLogs.md) · [ISO27001.md](ISO27001.md)
- [../01_Business/BusinessRules.md](../01_Business/BusinessRules.md) Data Privacy / Retention rules · [RuleTraceabilityMatrix.md](../01_Business/RuleTraceabilityMatrix.md)
- [../13_Operations/DisasterRecovery.md](../13_Operations/DisasterRecovery.md) (India-only DR constraint)
