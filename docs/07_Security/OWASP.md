# OWASP Top 10 — Zaroorat Mitigations

> Status: Reviewed — 2026-07-02

How Zaroorat's architecture addresses each OWASP Top 10 (2021) category. Cross-referenced against decisions already made elsewhere in this docs tree rather than introduced fresh — security is meant to be load-bearing throughout, not bolted on here.

| # | Category | Zaroorat Mitigation |
|---|---|---|
| A01 | Broken Access Control | RBAC ([RBAC.md](RBAC.md)) + resource-level authorization ([Authorization.md](Authorization.md)) enforced at API Gateway and per-service; no client-supplied ID is trusted for ownership checks (IDOR prevention) |
| A02 | Cryptographic Failures | TLS 1.2+ in transit, AES-256 at rest, field-level encryption for PII/documents ([Encryption.md](Encryption.md)); no raw payment card data stored ([PCI.md](PCI.md)) |
| A03 | Injection | FastAPI + SQLAlchemy ORM with parameterized queries by default (see [09_Backend/DatabaseAccess.md](../09_Backend/DatabaseAccess.md)); no raw string-concatenated SQL permitted per [09_Backend/CodingGuidelines.md](../09_Backend/CodingGuidelines.md) |
| A04 | Insecure Design | Threat modeling done upfront ([ThreatModel.md](ThreatModel.md)) rather than retrofitted; business-rule enforcement (BR-2, BR-3, BR-9) treated as security-relevant, not just business logic — see [Authorization.md](Authorization.md) union/fare-floor boundary |
| A05 | Security Misconfiguration | Infrastructure-as-code ([10_DevOps/Terraform.md](../10_DevOps/Terraform.md)) avoids manual config drift; secrets never in default/example config ([Secrets.md](Secrets.md)) |
| A06 | Vulnerable and Outdated Components | Dependency scanning in CI/CD ([10_DevOps/CI-CD.md](../10_DevOps/CI-CD.md)); FastAPI/React Native/React Admin kept on maintained versions |
| A07 | Identification and Authentication Failures | OTP rate-limiting and attempt-limiting ([Authentication.md](Authentication.md)); short-lived JWTs with rotation-on-use refresh tokens ([JWT.md](JWT.md), [RefreshTokens.md](RefreshTokens.md)) |
| A08 | Software and Data Integrity Failures | Append-only audit/ledger tables ([05_Database/AuditTables.md](../05_Database/AuditTables.md)) prevent silent tampering with financial/dispute records; CI/CD pipeline signs/verifies deploy artifacts ([10_DevOps/CI-CD.md](../10_DevOps/CI-CD.md)) |
| A09 | Security Logging and Monitoring Failures | Admin action audit log ([AuditLogs.md](AuditLogs.md)) distinct from domain audit trail; SOS/security-relevant events prioritized in monitoring ([12_Deployment/Monitoring.md](../12_Deployment/Monitoring.md)) |
| A10 | Server-Side Request Forgery (SSRF) | Outbound requests from services (e.g., payment gateway callbacks, map/geocoding lookups) restricted to an explicit allowlist of external hosts; no service accepts arbitrary user-supplied URLs for server-side fetching |

## Kashmir-Specific Security Considerations Beyond Standard OWASP

- **SOS event integrity (A08-adjacent):** an SOS event must not be spoofable or suppressible — `sos_events` writes are append-only and every trigger is logged even if later determined to be a false alarm, since under-logging a safety event is a much worse failure mode than over-logging one (see [05_Database/AuditTables.md](../05_Database/AuditTables.md)).
- **Driver document fraud (A04-adjacent):** given the trust-and-safety stakes of a tourist-facing platform, [ThreatModel.md](ThreatModel.md) treats fraudulent driver verification as a first-class threat, not a generic data-quality issue.

## Review Cadence

This mapping should be revisited whenever the OWASP Top 10 is revised, or when [11_Testing/SecurityTesting.md](../11_Testing/SecurityTesting.md) identifies a gap not covered by the mitigations above.
