# Secrets Management

> Status: Reviewed — 2026-07-02

How credentials, API keys, and signing keys are stored and accessed across the 12 services in [04_Architecture/Microservices.md](../04_Architecture/Microservices.md).

> **MVP note (ADR-010) *(added 2026-07-09)*.** At MVP one modular-monolith deployable ([../04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md#adr-010-ship-as-a-modular-monolith-at-mvp-extractable-to-the-12-services-later)) loads the secret set; the per-service secret scoping described here is the **extraction target**. The inventory of secrets is unchanged.

## Secrets Inventory (Categories)

| Category | Examples | Storage |
|---|---|---|
| Database credentials | RDS connection strings per service | AWS Secrets Manager |
| JWT signing key | RS256 private key ([JWT.md](JWT.md)) | AWS Secrets Manager, accessible only to identity-service |
| Third-party API keys | UPI payment gateway, SMS provider, push notification provider | AWS Secrets Manager |
| Encryption keys | Field-level encryption keys ([Encryption.md](Encryption.md)) | AWS KMS (never extracted as plaintext secrets) |

## Storage Rule

**No secret is ever committed to source control**, hardcoded in application code, or stored in plaintext configuration files — enforced via pre-commit secret-scanning (see [10_DevOps/CI-CD.md](../10_DevOps/CI-CD.md)) in addition to policy.

## Access Pattern

- Services fetch secrets from AWS Secrets Manager at startup (or via short-lived cache) using their Kubernetes service account's IAM role — no service has standing access to another service's secrets (e.g., pricing-service cannot fetch payments-service's database credentials).
- Local development uses a separate, non-production secrets store (e.g., `.env.local`, gitignored) with dummy/sandbox credentials — never a copy of production secrets.

## Rotation

- Database credentials: rotated automatically via AWS Secrets Manager rotation (90-day default).
- Third-party API keys: rotated per provider's recommended cadence, or immediately upon suspected compromise.
- JWT signing key: rotated on a planned schedule (annually) with an overlap window (both old and new public keys accepted for verification) so in-flight tokens aren't invalidated abruptly.

## Incident Response

If a secret is suspected compromised (e.g., accidentally logged, committed to a branch), it is rotated immediately, not on the next scheduled cycle — see [13_Operations/IncidentResponse.md](../13_Operations/IncidentResponse.md) for the broader incident process this triggers.

## Admin/Ops Access to Secrets

Direct human access to production secrets is restricted to a small set of engineering roles via AWS IAM, logged per [AuditLogs.md](AuditLogs.md) — day-to-day application behavior never requires a human to handle raw secret values.

## Related

- [Encryption.md](Encryption.md) — what secrets protect
- [ThreatModel.md](ThreatModel.md) — secret-leakage threat scenarios
