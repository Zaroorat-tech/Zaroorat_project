# Encryption

> Status: Reviewed — 2026-07-02

Implements NFR-10/NFR-11 from [03_Requirements/NonFunctionalRequirements.md](../03_Requirements/NonFunctionalRequirements.md).

## Data in Transit

- **TLS 1.2 minimum**, TLS 1.3 preferred, for all client-to-Gateway and service-to-service traffic.
- Certificate management via AWS Certificate Manager (see [12_Deployment/AWS.md](../12_Deployment/AWS.md)).
- Given the connectivity-resilience requirements elsewhere in this project (patchy 2G/3G in hill stations, see [00_Project_Overview/Vision.md](../00_Project_Overview/Vision.md)), TLS handshake overhead is a real latency consideration on slow links — session resumption (TLS session tickets) is enabled to reduce repeated full-handshake cost on retried/reconnecting mobile clients.

## Data at Rest

- **AES-256** for encrypted storage, applied at two layers:
  1. **Database-level:** RDS encryption at rest (AWS-managed keys via KMS) for the entire PostgreSQL instance.
  2. **Field-level (additional):** the most sensitive fields get application-layer encryption on top of database-level encryption, not relying on database encryption alone:
     - `driver_documents` file references (license, vehicle registration, background check data) — see [05_Database/Schema.md](../05_Database/Schema.md) driver_service
     - Phone numbers in `identity_service.users` (PII, see [ISO27001.md](ISO27001.md)) — stored as `phone_number_ciphertext` (AES-256). Because a randomized-IV ciphertext cannot carry a UNIQUE index or back a login lookup, a **keyed HMAC blind index** (`phone_number_hmac`) is stored alongside it and carries uniqueness/lookup; the plaintext is never stored and never indexed. This resolves the review's encryption-vs-unique-index finding (see [05_Database/Schema.md](../05_Database/Schema.md) PII note).

## Key Management

- AWS KMS manages encryption keys; no application service ever handles raw encryption keys directly.
- Key rotation: automatic annual rotation for KMS-managed keys (AWS default), with the ability to force rotation immediately if a compromise is suspected.

## What Is NOT Separately Encrypted

Non-sensitive operational data (e.g., `zone_rate_configs`, `fixed_fare_routes`) relies on database-level encryption alone — field-level encryption is reserved for genuinely sensitive data (PII, identity documents), not applied blanket-wide, to avoid unnecessary query/performance overhead on data that doesn't warrant it.

## Payment Data

Zaroorat does not directly store raw payment card data — UPI payment flows go through a PCI-compliant gateway (see [PCI.md](PCI.md)); Zaroorat's own database stores only payment status, amount, and gateway references, never raw payment credentials.

## Encryption in the Mobile Apps

Locally cached sensitive data (refresh tokens, per [RefreshTokens.md](RefreshTokens.md)) uses platform secure storage (Android Keystore) rather than application-managed encryption — relying on the OS-provided secure enclave rather than reimplementing encryption primitives client-side.

## Related

- [Secrets.md](Secrets.md) — how encryption keys and other secrets (API keys, DB credentials) are themselves managed
- [PCI.md](PCI.md) — payment-specific compliance
