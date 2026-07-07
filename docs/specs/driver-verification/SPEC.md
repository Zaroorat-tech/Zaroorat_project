# Feature Spec — Driver Verification

> Status: In Review · Feature ID: FEAT-04 · Version: 0.2 · Owner: — · Last updated: 2026-07-07
>
> *Spec-review gate (2026-07-07): automated checks passed — all driver tables and the `DriverVerified` event resolve; cited BRs are V1. Three findings closed in v0.2: (1) `account_status_changes` is owned by **identity_service**, not driver-service — re-scoped as a coordinated write; (2) `driver_union_attributions` is owned by **partner_service** — re-scoped (driver-service only holds `referring_union_id` at registration); (3) the expiry force-offline no longer "emits `DriverWentOffline`" — that event is **location-service's** (missed-ping, BR-65); expiry force-offline is a driver-eligibility state change read synchronously by dispatch. Pending Product + Tech Lead approval.*

A driver submits license / vehicle-registration / photo documents, an admin reviews and approves or rejects, and only an approved driver with a valid, unexpired vehicle can go online and accept rides. Verification is the gate between "registered" and "earning." This spec **composes** the horizontal docs (see [../README.md](../README.md)); it does not restate them.

**Scope boundary with adjacent features:** phone/OTP identity and the `driver` role claim belong to [auth-onboarding](../auth-onboarding/SPEC.md) (precondition here). Union *agreement* terms and zone attribution config belong to [pricing-zone-config](../pricing-zone-config/SPEC.md); this feature only records which union referred/attributes a driver (FR-29). Going-online *dispatch eligibility* at ride time is consumed by [ride-booking](../ride-booking/SPEC.md); this feature owns the *verification/vehicle* half of that eligibility.

## 1. Problem Statement
Every driver on the platform carries a rider's safety and Zaroorat's regulatory standing, so no one may accept rides without verified identity, a valid license, and a road-legal vehicle ([BusinessRules.md](../../01_Business/BusinessRules.md) BR-11). Documents also **expire** — an insurance or registration lapse mid-operation must force the driver offline automatically, or the platform is dispatching illegal vehicles. Without a verification queue, an activation gate, and expiry enforcement, Zaroorat cannot safely or legally operate. If we don't solve it, the first incident is an uninsured vehicle on a booked trip.

## 2. Goals & Scope
- **Primary goal:** a registered driver submits documents, is reviewed by an admin within the onboarding SLA (<48h target, [Goals.md](../../00_Project_Overview/Goals.md)), and — once approved with a valid vehicle — can go online; an approved driver is auto-forced-offline the moment a required document expires.
- **In scope (V1):** document submission (license, registration, photo, background check); admin verification queue with approve/reject + reason; activation gate (BR-11); vehicle as a first-class verified entity (BR-71); expiry-driven force-offline for insurance/RC (BR-67/BR-68); vehicle-category match to booking (BR-69); one active session per vehicle (BR-70); good-standing check to go online (BR-66); post-activation fraud deactivation (ES-15); suspension with reason (BR-28); reactivation re-verification (BR-113); documents encrypted at rest (BR-116).
- **Out of scope / deferred:** automated document OCR/verification, driver incentives (P2), advanced fraud scoring (P2) — per [RuleTraceabilityMatrix.md](../../01_Business/RuleTraceabilityMatrix.md). Union *fare-floor* config → [pricing-zone-config](../pricing-zone-config/SPEC.md).
- **Actors:** Driver-Partner, Admin (Verification Reviewer) ([DriverJourney.md](../../02_Product/DriverJourney.md), [AdminJourney.md](../../02_Product/AdminJourney.md)).

## 3. Functional Requirements  → [FunctionalRequirements.md](../../03_Requirements/FunctionalRequirements.md)
- **FR-25** submit license/registration/photo documents · **FR-26** block online/accept until approved (BR-11) and auto-force-offline on registration/insurance expiry (BR-67/BR-68) · **FR-27** admin verification queue with approve/reject + rejection-reason capture. **FR-29** attribute driver to a union / mark independent (referral link at register).

## 4. Non-Functional Requirements (validation gates)  → [NonFunctionalRequirements.md](../../03_Requirements/NonFunctionalRequirements.md)
- **NFR-14/NFR-15** submission usable first-time on a low-end device (low-tech driver-partners) · **NFR-10** documents encrypted at rest (AES-256, BR-116) · **NFR-12** admin verification/suspension actions in the immutable audit trail · **NFR-19** driver-service independently deployable.

## 5. Business Rules (all V1 unless noted)  → [BusinessRules.md](../../01_Business/BusinessRules.md)
- Activation: **BR-11** verification before activation · **BR-66** going online requires good standing (verified + vehicle OK).
- Vehicle (first-class entity): **BR-67** expired insurance forces offline · **BR-68** expired RC blocks acceptance · **BR-69** vehicle category matches booking · **BR-70** one driver session per vehicle · **BR-71** vehicle verification gate.
- Account: **BR-28** suspension requires reason · **BR-113** reactivation requires re-verification.
- Data protection: **BR-116** documents encrypted at rest.

## 6. Design & Data Flow
- **Services:** driver-service (accounts, documents, vehicles, availability gate). Admin actions proxied via admin-gateway. See [Microservices.md](../../04_Architecture/Microservices.md) / [LLD.md](../../04_Architecture/LLD.md).
- **Sequence:** [SequenceDiagrams.md](../../04_Architecture/SequenceDiagrams.md) UC-3.
- **Jobs:** a scheduled expiry sweep forces offline on lapsed insurance/RC ([BackgroundJobs.md](../../09_Backend/BackgroundJobs.md), BR-67/68); missed-ping auto-offline (BR-65) is location-service's, referenced here only for the eligibility picture.
- **Events (via outbox):** emits `DriverVerified` (→ partner-service attribution eligibility + notification "you can go online"). Documents stored in S3/MinIO with encryption. See [EventArchitecture.md](../../04_Architecture/EventArchitecture.md). **Note:** expiry-driven force-offline does **not** emit `DriverWentOffline` — that event is location-service's missed-ping event (BR-65). An expired-vehicle driver is excluded by the **synchronous dispatch eligibility check** (ride-service → driver-service) reading `driver_accounts.status` / vehicle expiry, so no new event is invented.

## 7. API Contracts  → [DriverAPI.md](../../06_APIs/DriverAPI.md) · [AdminAPI.md](../../06_APIs/AdminAPI.md)
- Driver: `POST /drivers/register` · `POST /drivers/{id}/documents` (multipart) · `GET /drivers/{id}/verification` (shows per-doc `expiry_date`) · `PATCH /drivers/{id}/availability` (ZRT-4001 if not active).
- Admin: `GET /admin/drivers/verification-queue` · `PATCH /admin/drivers/{id}/verification` → proxies `PATCH /drivers/{id}/verification` approve/reject (ZRT-4002 on reject, UC-3 alternate).

## 8. Database  → [Schema.md](../../05_Database/Schema.md) · [IndexStrategy.md](../../05_Database/IndexStrategy.md)
- **Primary writer of (driver-service schema):** `driver_accounts` (`status` gate BR-11, `referring_union_id` at registration), `driver_documents` (`review_status`, `expiry_date`, encrypted BR-116), `vehicles` (`verification_status` BR-71, `insurance_expiry` BR-67, `registration_expiry` BR-68, `ride_type` BR-69, `active_session_id` uniqueness BR-70).
- **Coordinates / reads (owned elsewhere, by UUID + event):** `account_status_changes` (**identity_service** — suspend/deactivate/reactivate with reason BR-28/BR-113); `driver_union_attributions` (**partner_service** — the durable attribution FR-29, written when `DriverVerified` confirms eligibility); driver `user_id` (identity).

## 9. Constraints & Assumptions
- **Constraints:** documents encrypted at rest and access-controlled ([Encryption.md](../../07_Security/Encryption.md), BR-116); admin verification/suspension actions RBAC-gated (Verification Reviewer role) and audited (NFR-12, [RBAC.md](../../07_Security/RBAC.md), [AuditLogs.md](../../07_Security/AuditLogs.md)); no cross-service FK — driver referenced elsewhere by UUID + events; vehicle is a first-class entity, not a column on the driver ([RuleTraceabilityMatrix.md](../../01_Business/RuleTraceabilityMatrix.md) vehicle decision).
- **Assumptions:** S3/MinIO available for document storage; expiry dates are captured at document submission; identity-service has already issued the `driver` role (auth-onboarding precondition).

## 10. Edge Cases & Error Handling  → [ErrorScenarios.md](../../03_Requirements/ErrorScenarios.md)
- **ES-15** verification data found fraudulent after activation → immediate deactivation from Admin console; all completed trips remain in the audit trail for investigation.
- **Document rejected** → ZRT-4002; driver notified with reason, resubmits, returns to queue (UC-3 alternate).
- **Go-online attempt while pending/rejected** → ZRT-4001, blocked with an explanation (AC-11).
- **Insurance/RC expires mid-operation (BR-67/68)** → expiry sweep forces offline; a driver already on a trip completes it, but cannot accept the next until renewed (feature-specific; add to ErrorScenarios.md if catalogued).
- **Vehicle category ≠ booking type (BR-69)** → driver excluded from that dispatch (consumed by ride-booking).

## 11. Testing & Validation  → [TestingStrategy.md](../../11_Testing/TestingStrategy.md)
- **Unit:** activation gate (BR-11) — availability toggle rejected unless `status=approved` + vehicle OK (BR-66); expiry evaluation (BR-67/68); category match (BR-69).
- **Integration (real DB):** submit→queue→approve→can-go-online (UC-3); reject→notify→resubmit loop; expiry sweep flips an online driver offline; `active_session_id` uniqueness blocks a second session per vehicle (BR-70).
- **Security ([SecurityTesting.md](../../11_Testing/SecurityTesting.md)):** document encryption-at-rest; RBAC — only Verification Reviewer can approve (ZRT-9003); post-activation deactivation is immediate and audited (ES-15).
- **BR-traceability:** each V1 BR above has ≥1 named test.

## 12. Acceptance Criteria (the "done" contract)
1. A registered but unverified driver cannot toggle Available/Online; the attempt is blocked with a clear reason (AC-11/ZRT-4001/BR-11).
2. A submitted document set appears in the admin verification queue; an approve activates the account and emits `DriverVerified`; a reject records a reason, notifies the driver, and returns them to resubmit (UC-3/ZRT-4002).
3. An approved driver with a **valid** vehicle can go online; a driver whose vehicle is unverified or whose insurance/RC is expired cannot (BR-66/BR-67/BR-68/BR-71).
4. When insurance or RC expires, the expiry sweep forces the driver offline automatically; they cannot accept a new ride until a renewed document is on file (FR-26/BR-67/BR-68).
5. A vehicle can hold only one active driver session at a time (BR-70).
6. A driver's vehicle category must match the booking's ride type to be dispatched (BR-69).
7. Documents are stored encrypted at rest and are only accessible to RBAC-authorized reviewers (BR-116/NFR-10).
8. On discovering fraudulent verification after activation, Admin can deactivate immediately while all completed-trip records remain in the audit trail (ES-15).

## 13. Task Breakdown
> Small, independently buildable; hand over one at a time. Each traces to a section/ID.

- **T-1** driver-service skeleton: `driver_accounts` + `POST /drivers/register` with `status=pending` and optional `referring_union_id` (FR-29). *(§8)* — **build sub-plan: [T-1.build.md](T-1.build.md)** (T-1.1 … T-1.4).
- **T-2** `POST /drivers/{id}/documents` (multipart) → encrypted S3/MinIO store + `driver_documents` with `expiry_date` capture (FR-25/BR-116). *(§8)* — **build sub-plan: [T-2.build.md](T-2.build.md)** (T-2.1 … T-2.5).
- **T-3** `vehicles` as first-class entity: `verification_status`, `insurance_expiry`, `registration_expiry`, `ride_type`, `active_session_id` (BR-67–BR-71). *(§8)* — **build sub-plan: [T-3.build.md](T-3.build.md)** (T-3.1 … T-3.3).
- **T-4** admin verification queue: `GET /admin/drivers/verification-queue` + `PATCH .../verification` approve/reject with reason, RBAC Verification Reviewer, audit log (FR-27/BR-28/NFR-12, ZRT-4002). *(§7, AC-2)* — **build sub-plan: [T-4.build.md](T-4.build.md)** (T-4.1 … T-4.5).
- **T-5** activation gate: `PATCH /drivers/{id}/availability` rejects unless approved + good standing (BR-11/BR-66, ZRT-4001). *(FR-26, AC-1/AC-3)* — **build sub-plan: [T-5.build.md](T-5.build.md)** (T-5.1 … T-5.4).
- **T-6** expiry sweep job: on lapsed insurance/RC, flip the driver's eligibility state so the synchronous dispatch eligibility check excludes them (BR-67/BR-68) — no `DriverWentOffline` emission (that is location-service's missed-ping event). *(§6, AC-4)* — **build sub-plan: [T-6.build.md](T-6.build.md)** (T-6.1 … T-6.4).
- **T-7** vehicle-session uniqueness (BR-70) + category-match exposure for dispatch eligibility (BR-69). *(AC-5/AC-6)* — **build sub-plan: [T-7.build.md](T-7.build.md)** (T-7.1 … T-7.3).
- **T-8** post-activation deactivation path (ES-15) + `account_status_changes` suspension/reactivation-re-verification (BR-28/BR-113). *(AC-8)* — **build sub-plan: [T-8.build.md](T-8.build.md)** (T-8.1 … T-8.4).
- **T-9** emit `DriverVerified` via the transactional outbox → notification "you can go online" (BR-11). *(§6, AC-2)* — **build sub-plan: [T-9.build.md](T-9.build.md)** (T-9.1 … T-9.3).
- **T-10** tests: unit (activation gate, expiry, category), integration (queue→approve→online, reject loop, expiry sweep, session uniqueness), security (doc encryption, RBAC, immediate deactivation). *(§11)* — **build sub-plan: [T-10.build.md](T-10.build.md)** (T-10.1 … T-10.4).

## Definition of Done
Per [../README.md](../README.md): all 8 acceptance criteria pass; ES-15 behaves as specified; NFR-10 document encryption and NFR-12 audit satisfied; each V1 BR has a passing test; document-encryption and RBAC security tests green; horizontal docs remain consistent with what shipped.
