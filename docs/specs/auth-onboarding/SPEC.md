# Feature Spec — Auth & Onboarding

> Status: In Review · Feature ID: FEAT-02 · Version: 0.2 · Owner: — · Last updated: 2026-07-07
>
> *Spec-review gate (2026-07-07): automated checks passed — every referenced table/BR/ZRT resolves; all cited BRs are V1 in [RuleTraceabilityMatrix.md](../../01_Business/RuleTraceabilityMatrix.md); deferred items (data export BR-118, fraud scoring BR-43/45/46/47) correctly excluded; BR-80 correctly left to ride-booking. Two findings closed in v0.2: (1) removed invented `AccountCreated`/`AccountStatusChanged` events — identity-service is a synchronous auth authority and is **not** an event-publishing/outbox service per the traceability matrix; (2) corrected `fraud_flags` ownership (TBD, candidate safety-service) — the V1 commitment is device-fingerprint capture in `sessions`. Pending Product + Tech Lead approval to advance to Approved.*

Phone + OTP identity for every actor (rider, driver, admin), the session/token lifecycle that keeps them logged in, and the account lifecycle (lock, reactivate, delete). This is the feature that **unblocks everything else** — no booking, payment, verification, or safety flow exists without an authenticated identity. This spec is a **composition** over the horizontal docs (see [../README.md](../README.md)), not a restatement.

**Scope boundary with adjacent features:** this feature owns identity, sessions, and account lifecycle. Driver *verification* (documents, activation gate) is [driver-verification](../driver-verification/SPEC.md); emergency-contact management and the safety uses of identity are [trust-safety](../trust-safety/SPEC.md); RBAC *policy* is owned by [07_Security/RBAC.md](../../07_Security/RBAC.md) — this feature only issues the role claim.

## 1. Problem Statement
Every Zaroorat actor must be identifiable and authenticated before any money, ride, or safety action, but the target market has low tech familiarity and unreliable connectivity ([NonFunctionalRequirements.md](../../03_Requirements/NonFunctionalRequirements.md) NFR-14/15), so password-based auth is a non-starter. Phone + OTP is the only login primitive that works for a first-time driver-partner on a low-end device. Without a hardened OTP/session/account-lifecycle layer — expiry, attempt limits, lockout, revocation — the platform is trivially abusable and cannot satisfy DPDP deletion obligations. If we don't solve it first, no other feature can be built or tested.

## 2. Goals & Scope
- **Primary goal:** a first-time user registers and logs in with phone + OTP in one uninterrupted flow, receives a role-scoped session, and stays logged in across app restarts without re-entering an OTP until the refresh token expires.
- **In scope (V1):** OTP request/verify with expiry (BR-77), attempt cap (BR-78), resend cooldown (BR-79); access + refresh token issuance and rotation; role assignment (BR-82 → RBAC); phone uniqueness (BR-111); account lockout (BR-110); bounded concurrent sessions (BR-108); device-fingerprint **capture** for duplicate-account detection (BR-44, capture-only); account reactivation re-verification (BR-113); deletion request intake (BR-112/BR-114).
- **Out of scope / deferred:** device-reputation / VPN / root / mock-location **scoring** (P2 — BR-43/45/46/47, only fingerprint *capture* is V1); data export self-service (P2 — BR-118); PIN/biometric credentials (BR-109 mostly N/A, OTP-primary) — per [RuleTraceabilityMatrix.md](../../01_Business/RuleTraceabilityMatrix.md). Trip-start OTP (BR-80) is owned by ride-booking, not this feature.
- **Actors:** Local/Tourist Rider, Driver-Partner, Admin ([CustomerJourney.md](../../02_Product/CustomerJourney.md), [DriverJourney.md](../../02_Product/DriverJourney.md), [AdminJourney.md](../../02_Product/AdminJourney.md)).

## 3. Functional Requirements  → [FunctionalRequirements.md](../../03_Requirements/FunctionalRequirements.md)
- **FR-1** register/login via phone + OTP, expiry (BR-77) and max-attempts (BR-78) enforced server-side.
- **FR-2** issue a refreshable session token; refresh without re-entering OTP.
- **FR-3** assign a role (Rider / Driver / Admin + sub-role) to every authenticated identity, enforced via RBAC.

## 4. Non-Functional Requirements (validation gates)  → [NonFunctionalRequirements.md](../../03_Requirements/NonFunctionalRequirements.md)
- **NFR-13** short-lived access token (900s) + rotating refresh token · **NFR-10/NFR-11** PII encrypted at rest (AES-256) and TLS 1.2+ in transit · **NFR-14** login usable first-time with no tutorial · **NFR-15** works on low-end Android · **NFR-18** SMS is the OTP delivery channel and must survive hill-station push gaps.

## 5. Business Rules (all V1 unless noted)  → [BusinessRules.md](../../01_Business/BusinessRules.md)
- OTP: **BR-77** expiry · **BR-78** max verify attempts (default 5) · **BR-79** resend cooldown.
- Identity: **BR-81** verified phone required · **BR-82** token lifecycle → Security docs · **BR-111** phone uniqueness.
- Account: **BR-108** bounded concurrent sessions (oldest-evict) · **BR-110** lockout after failed attempts · **BR-113** reactivation requires re-verification.
- Privacy/fraud: **BR-112** deletion within legal limits · **BR-114** deletion subject to legal holds (crypto-shred) · **BR-115** PII masked by default · **BR-44** duplicate-account **capture** via `device_fingerprint` (scoring is P2). **BR-109** credential complexity — N/A while OTP-primary.
- Security cross-cut: **BR-131–BR-135** token lifetimes / re-auth / rate-limit / encryption → [07_Security](../../07_Security/).

## 6. Design & Data Flow
- **Services:** identity-service (OTP, sessions, accounts, deletion requests). See [Microservices.md](../../04_Architecture/Microservices.md) / [LLD.md](../../04_Architecture/LLD.md). OTP SMS send and rate-limit are enforced at the API Gateway ([Authentication.md](../../06_APIs/Authentication.md) Rate Limiting).
- **Security model** (authoritative): [07_Security/Authentication.md](../../07_Security/Authentication.md), [JWT.md](../../07_Security/JWT.md) (RS256, claims), [RefreshTokens.md](../../07_Security/RefreshTokens.md) (rotation-on-use, reuse detection), [RBAC.md](../../07_Security/RBAC.md), [Encryption.md](../../07_Security/Encryption.md) (field-level PII + blind index).
- **No domain events (V1):** identity-service is a **synchronous auth authority**, not an event publisher — the [traceability matrix](../../01_Business/RuleTraceabilityMatrix.md) lists outbox/event owners as ride, payments, driver, partner, and safety only. Downstream services obtain identity from JWT claims + `user_id` UUID lookups, so account create/suspend needs no published event in V1. (If a future consumer needs one, add it to [EventArchitecture.md](../../04_Architecture/EventArchitecture.md) first, then emit via a new outbox.)

## 7. API Contracts  → [Authentication.md](../../06_APIs/Authentication.md)
- `POST /auth/otp/request` (ZRT-9001 invalid phone) · `POST /auth/otp/verify` (ZRT-7001 invalid/expired OTP, ZRT-7003 max attempts) · `POST /auth/token/refresh` (ZRT-7002 invalid/expired refresh) · `POST /auth/logout` (204).
- Admin uses the **same** OTP flow with `role: admin` + RBAC sub-role claim — no separate admin auth path.
- Account lifecycle (deletion/reactivation) surfaces via profile/admin endpoints ([CustomerAPI.md](../../06_APIs/CustomerAPI.md), [AdminAPI.md](../../06_APIs/AdminAPI.md)); `data_subject_requests` intake per [DataGovernance.md](../../07_Security/DataGovernance.md).

## 8. Database  → [Schema.md](../../05_Database/Schema.md) · [IndexStrategy.md](../../05_Database/IndexStrategy.md)
- **Primary writer of (identity-service schema):** `users` (unique `phone_number` BR-111, `failed_login_count`/`locked_until` BR-110, field-level PII encryption BR-115), `otp_requests` (`expires_at` BR-77, `attempt_count`/`max_attempts` BR-78), `sessions` (`device_fingerprint` BR-44/BR-108 concurrent-session cap), `account_status_changes` (BR-28/BR-113), `data_subject_requests` (BR-112/114).
- **Device-fingerprint capture (BR-44):** the V1 commitment is capturing `sessions.device_fingerprint`; the `fraud_flags` store that scores against it has a **TBD owning service** (candidate safety-service per [Schema.md](../../05_Database/Schema.md) / [Microservices.md](../../04_Architecture/Microservices.md)) and scoring is P2 — this feature only writes the fingerprint.
- Blind index on encrypted phone for uniqueness/lookup ([Encryption.md](../../07_Security/Encryption.md)).

## 9. Constraints & Assumptions
- **Constraints:** OTP-primary, offline-tolerant not offline-first (ADR-004, [ArchitectureDecisionRecord.md](../../04_Architecture/ArchitectureDecisionRecord.md)); no cross-service FK — other services reference `user_id` by UUID + events ([Microservices.md](../../04_Architecture/Microservices.md)); PII encrypted at rest with blind index for lookup (BR-115/116); refresh rotation-on-use with reuse detection ([RefreshTokens.md](../../07_Security/RefreshTokens.md)); deletion is crypto-shred, subject to legal holds (BR-114, [DataGovernance.md](../../07_Security/DataGovernance.md)).
- **Assumptions:** SMS gateway available with per-phone rate-limit at the gateway; KMS/Secrets Manager available for the field-encryption key ([Secrets.md](../../07_Security/Secrets.md)).

## 10. Edge Cases & Error Handling  → [ErrorScenarios.md](../../03_Requirements/ErrorScenarios.md)
No ES-x row is auth-specific in the current catalog; the following are feature-specific and should be added to [ErrorScenarios.md](../../03_Requirements/ErrorScenarios.md) if treated as first-class:
- **OTP expired / max attempts** → ZRT-7001 / ZRT-7003; client must request a **fresh** OTP, never retry the same code.
- **Refresh reuse detected** → invalidate the whole token family, force re-auth (ZRT-7002) — [RefreshTokens.md](../../07_Security/RefreshTokens.md).
- **Lockout reached (BR-110)** → block verify attempts until `locked_until`, surface a clear reason not a generic failure.
- **Concurrent-session cap exceeded (BR-108)** → evict oldest session rather than reject the new login.
- **Deletion request under legal hold (BR-114)** → accept and record the request, defer erasure, communicate the hold — never silently drop.

## 11. Testing & Validation  → [TestingStrategy.md](../../11_Testing/TestingStrategy.md)
- **Unit:** OTP expiry/attempt-count guards (BR-77/78), lockout counter (BR-110), concurrent-session eviction (BR-108).
- **Integration (real DB):** phone-uniqueness enforcement (BR-111) incl. blind-index path; refresh rotation + reuse-detection revoking the family; role claim present and correct for rider/driver/admin (FR-3).
- **Security ([SecurityTesting.md](../../11_Testing/SecurityTesting.md)):** OTP brute-force rate-limit; JWT signature/claim tampering rejected; PII encryption-at-rest verified; deletion crypto-shred renders PII unreadable while audit stays intact.
- **BR-traceability:** each V1 BR above has ≥1 named test (README DoD).

## 12. Acceptance Criteria (the "done" contract)
1. A new phone completes request→verify and receives access + refresh tokens with `is_new_user: true`; the same phone cannot create a second account (BR-111).
2. An OTP is rejected after `expires_at` (BR-77) and after the attempt cap with ZRT-7003 (BR-78); a fresh OTP is required — the same code cannot be retried.
3. A valid refresh token returns a new access token without OTP (FR-2); a **reused** (rotated-out) refresh token invalidates the family and forces re-auth (ZRT-7002).
4. Every issued token carries the correct role claim (rider/driver/admin + sub-role), enforced by RBAC downstream (FR-3, ZRT-9003 on mismatch).
5. After the configured failed-attempt threshold the account is locked until `locked_until` with an explicit reason (BR-110).
6. A new login beyond the concurrent-session cap evicts the oldest session rather than failing (BR-108).
7. Stored phone/PII is encrypted at rest and unreadable in the raw table; lookup/uniqueness still works via blind index (BR-115/NFR-10).
8. A deletion request is recorded; where a legal hold applies, erasure is deferred and the hold is surfaced, not silently ignored (BR-112/BR-114).

## 13. Task Breakdown
> Small, independently buildable; hand over one at a time. Each traces to a section/ID.

- **T-1** identity-service skeleton: `users` schema with encrypted PII + blind index, `phone_number` unique constraint (BR-111/BR-115). *(§8)* — **build sub-plan: [T-1.build.md](T-1.build.md)** (T-1.1 … T-1.6).
- **T-2** `otp_requests` + `POST /auth/otp/request`: generate/store OTP, `expires_at`, gateway SMS send, per-phone rate-limit hook (BR-77/79, NFR-18). *(FR-1)* — **build sub-plan: [T-2.build.md](T-2.build.md)** (T-2.1 … T-2.6).
- **T-3** `POST /auth/otp/verify`: attempt-count guard + max-attempts (BR-78, ZRT-7001/7003); issue access token (RS256) + refresh token on success. *(FR-1/FR-2)* — **build sub-plan: [T-3.build.md](T-3.build.md)** (T-3.1 … T-3.5).
- **T-4** refresh rotation + reuse detection: `POST /auth/token/refresh`, `POST /auth/logout`, token-family revoke (BR-82, ZRT-7002). *(FR-2, §10)* — **build sub-plan: [T-4.build.md](T-4.build.md)** (T-4.1 … T-4.6).
- **T-5** role claim + RBAC integration: embed role/sub-role in JWT; verify downstream 403 path (FR-3, ZRT-9003). *(§6)* — **build sub-plan: [T-5.build.md](T-5.build.md)** (T-5.1 … T-5.4).
- **T-6** `sessions` with `device_fingerprint` capture (fingerprint only; `fraud_flags` scoring is P2, owner TBD) + concurrent-session cap/oldest-evict (BR-44 capture, BR-108). *(§8, §10)* — **build sub-plan: [T-6.build.md](T-6.build.md)** (T-6.1 … T-6.4).
- **T-7** account lockout: `failed_login_count`/`locked_until` + lockout enforcement in verify (BR-110). *(AC-5)* — **build sub-plan: [T-7.build.md](T-7.build.md)** (T-7.1 … T-7.4).
- **T-8** account lifecycle: `account_status_changes` reactivation-re-verification (BR-113) + `data_subject_requests` deletion intake with legal-hold handling and crypto-shred (BR-112/114). *(§10)* — **build sub-plan: [T-8.build.md](T-8.build.md)** (T-8.1 … T-8.5).
- **T-9** PII masking by default in API responses and admin views (BR-115) — phone/PII returned masked unless the caller's role explicitly authorizes full access. *(§5, NFR-10)* — **build sub-plan: [T-9.build.md](T-9.build.md)** (T-9.1 … T-9.4).
- **T-10** tests: unit (OTP/lockout/eviction), integration (uniqueness, refresh reuse, role claim), security (brute-force, JWT tamper, encryption-at-rest, crypto-shred). *(§11)* — **build sub-plan: [T-10.build.md](T-10.build.md)** (T-10.1 … T-10.4).

## Definition of Done
Per [../README.md](../README.md): all 8 acceptance criteria pass; every §10 edge case behaves as specified; NFR-13 token lifecycle and NFR-10/11 encryption measured; each V1 BR has a passing test; refresh-reuse and encryption-at-rest security tests green; horizontal docs remain consistent with what shipped.
