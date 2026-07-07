# Security Testing

> Status: Reviewed — 2026-07-02

Verifies the controls defined in [07_Security](../07_Security/) actually hold — a threat model and a mitigation list are only as good as the testing that confirms they work in practice.

## Automated Security Testing (Every PR / CI)

Per [10_DevOps/CI-CD.md](../10_DevOps/CI-CD.md) pipeline stage 4:

- **Dependency vulnerability scanning** — implements [07_Security/OWASP.md](../07_Security/OWASP.md) A06
- **Secret scanning** — no committed secrets, implements [07_Security/Secrets.md](../07_Security/Secrets.md) "Storage Rule"
- **Static analysis (SAST)** — flags injection risks (A03), insecure patterns before merge

## Targeted Test Cases by OWASP Category

| OWASP Category | Test |
|---|---|
| A01 Broken Access Control | Attempt to access another rider's trip history / another driver's earnings via `token.sub` mismatch — must return 403/404, not the data ([07_Security/Authorization.md](../07_Security/Authorization.md) IDOR checks) |
| A01 (admin) | Attempt an admin action outside a sub-role's granted permissions (e.g., Verification Reviewer attempting a payout run) — must be denied per [07_Security/RBAC.md](../07_Security/RBAC.md) |
| A02 Cryptographic Failures | Verify TLS is enforced (no plaintext fallback), verify field-level encryption is actually applied to driver documents/phone numbers, not just database-level ([07_Security/Encryption.md](../07_Security/Encryption.md)) |
| A03 Injection | Fuzz test API inputs against SQL injection patterns — should fail safely given parameterized queries ([09_Backend/DatabaseAccess.md](../09_Backend/DatabaseAccess.md)) |
| A07 Auth Failures | Verify OTP rate limiting and attempt limiting actually trigger ([07_Security/Authentication.md](../07_Security/Authentication.md)); verify refresh token reuse detection invalidates the session family ([07_Security/RefreshTokens.md](../07_Security/RefreshTokens.md)) |
| A08 Integrity | Attempt to `UPDATE`/`DELETE` an append-only table (`commission_ledger_entries`, `fares`) directly — must be blocked at the database level, not just application discipline ([05_Database/AuditTables.md](../05_Database/AuditTables.md), [09_Backend/DatabaseAccess.md](../09_Backend/DatabaseAccess.md)) |

## Business-Rule Security Boundary Tests

Given [07_Security/Authorization.md](../07_Security/Authorization.md) treats BR-9 (fare-floor authorization) as a security boundary, not just a validation rule, it gets explicit security-test coverage: attempt to set a fare floor for a zone with no agreement via direct API call (bypassing the Admin UI's client-side guard, [08_Frontend/Components.md](../08_Frontend/Components.md) `FareFloorGuard`) — must be rejected server-side (ZRT-5001) regardless of client-side guard bypass.

## SOS-Specific Security Testing

Per [07_Security/ThreatModel.md](../07_Security/ThreatModel.md) "SOS Spoofing or Suppression": test that SOS rate-limiting doesn't block a legitimate repeated trigger (false-negative-averse per the stated design principle), and that an SOS event is never silently dropped under any tested failure injection (network partition, service restart mid-request).

## New-Control Coverage *(added 2026-07-03 — controls introduced in the ARB remediation had no tests)*

| Control | Test |
|---|---|
| **East-west NetworkPolicy** (S-1, [07_Security/Authorization.md](../07_Security/Authorization.md)) | From a pod with no allow rule, attempt a direct connection to payments-service — must be refused at the network layer, proving the "payments is segmented" claim ([07_Security/PCI.md](../07_Security/PCI.md)) rather than assuming it. Also assert an internal call without a valid service-identity token is rejected. |
| **Transactional outbox** ([04_Architecture/EventArchitecture.md](../04_Architecture/EventArchitecture.md)) | Crash a publisher between DB commit and relay publish — assert the event is still delivered (from the outbox) after restart, i.e. **no lost `RideCompleted` → no missed commission**. |
| **Webhook idempotency** (`payment_events`, [06_APIs/PaymentAPI.md](../06_APIs/PaymentAPI.md)) | Replay the same UPI gateway callback (same `gateway_event_id`) twice and out-of-order — assert one effect only, no double-capture, and an unsigned callback is rejected (`signature_verified=false` → no state change). |
| **Crypto-shred erasure** ([07_Security/DataGovernance.md](../07_Security/DataGovernance.md) §5) | Issue an erasure request, then assert T1 PII is unrecoverable (key destroyed) **while** the immutable ledger/audit rows still exist and reconcile — erasure honored without breaking append-only integrity. Assert a `legal_hold` blocks completion until cleared. |
| **Maker-checker** (`approval_requests`, BR-122) | Assert a fare-floor/payout change cannot be *applied* by the same admin who requested it (`checker_admin_id <> requested_by_admin_id`). |

## Periodic Penetration Testing

Beyond automated CI checks, a periodic (e.g., pre-Phase-3-launch, then annually) third-party or manual penetration test covering the full OWASP Top 10 and the Kashmir-specific threats in [07_Security/ThreatModel.md](../07_Security/ThreatModel.md) — automated scanning catches known patterns, but human-driven testing is needed for business-logic abuse cases (e.g., creative fare-manipulation attempts) that automated tools don't reliably find.

## Related

- [07_Security](../07_Security/) — the controls this validates
- [TestingStrategy.md](TestingStrategy.md) — how this fits the overall test pyramid
