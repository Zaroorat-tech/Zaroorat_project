# Coding Guidelines

> Status: Reviewed — 2026-07-02

Style and discipline conventions across all backend modules — the 12 service boundaries kept as modules under [ADR-010](../04_Architecture/ArchitectureDecisionRecord.md#adr-010-ship-as-a-modular-monolith-at-mvp-extractable-to-the-12-services-later) — tying together [FolderStructure.md](FolderStructure.md), [ServiceArchitecture.md](ServiceArchitecture.md), [RepositoryPattern.md](RepositoryPattern.md), [DatabaseAccess.md](DatabaseAccess.md), [DependencyInjection.md](DependencyInjection.md), and [ExceptionHandling.md](ExceptionHandling.md) into a single set of expectations.

## Language & Tooling

- Python 3.12+, fully type-hinted (no untyped function signatures in `services/` or `repositories/`) — type checking (mypy or equivalent) runs in CI ([10_DevOps/CI-CD.md](../10_DevOps/CI-CD.md)).
- Pydantic v2 for all request/response schemas and settings.
- Formatting/linting enforced automatically (e.g., ruff/black-equivalent), not left to reviewer nitpicking.

## Layering Discipline (Non-Negotiable)

The single most important rule in this document, since it's what every other 09_Backend doc depends on: **`api/` → `services/` → `repositories/`, strictly one direction** (see [ServiceArchitecture.md](ServiceArchitecture.md)). A PR that has a router calling a repository directly, or a repository containing an `if` statement implementing a business rule, should not pass review regardless of how small the shortcut seems.

## Business Rule Traceability

Any code implementing a rule from [01_Business/BusinessRules.md](../01_Business/BusinessRules.md) or a requirement from [03_Requirements/FunctionalRequirements.md](../03_Requirements/FunctionalRequirements.md) should reference the rule ID in a comment at the point of enforcement (e.g., `# BR-2: fare floor enforcement`) — not because the code needs explaining, but because it lets a future reader (or an auditor investigating a dispute, [02_Product/AdminJourney.md](../02_Product/AdminJourney.md)) trace business intent to implementation without archaeology.

## Money Handling

`Decimal`, never `float`, for any monetary value, enforced from the database layer ([DatabaseAccess.md](DatabaseAccess.md)) through to API responses — a linter rule or type-check should catch a `float` used where a money type is expected wherever tooling allows it.

## No Speculative Abstraction

Matching the general project principle: don't build a generic plugin system for payment methods when there are exactly two (cash, UPI); don't build configurable fare-calculation strategies beyond what [01_Business/PricingModel.md](../01_Business/PricingModel.md) actually specifies. Three similar lines beat a premature abstraction — consistent with how this entire docs tree has been written.

## Testing Expectations

- Every `services/` class has unit tests with faked repositories/clients ([DependencyInjection.md](DependencyInjection.md) override pattern).
- Every business rule (BR-1 through BR-15) has at least one test explicitly named after the rule it verifies, matching [03_Requirements/AcceptanceCriteria.md](../03_Requirements/AcceptanceCriteria.md) — see [11_Testing/UnitTesting.md](../11_Testing/UnitTesting.md).

## Commit & Review Discipline

Follows [10_DevOps/GitStrategy.md](../10_DevOps/GitStrategy.md); PRs touching pricing, payments, or safety-service code require the extra-reviewer rule already established in [05_Database/MigrationStrategy.md](../05_Database/MigrationStrategy.md) for the same domains.

## Logging

Structured logging (JSON, not free-text) with `request_id` on every log line, matching the correlation approach in [ExceptionHandling.md](ExceptionHandling.md) — never log secrets, OTP codes, or raw tokens (see [07_Security/AuditLogs.md](../07_Security/AuditLogs.md) exclusions), and never log full payment card or bank details (not applicable at V1 given [07_Security/PCI.md](../07_Security/PCI.md), but stated explicitly for when/if that changes).

## Related

Every other document in this folder — this file is the connective summary, not a replacement for the detail in each.
