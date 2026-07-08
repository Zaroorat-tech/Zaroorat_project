# Testing Strategy

> Status: Reviewed — 2026-07-02

Umbrella testing strategy, tying together [UnitTesting.md](UnitTesting.md), [IntegrationTesting.md](IntegrationTesting.md), [PerformanceTesting.md](PerformanceTesting.md), [LoadTesting.md](LoadTesting.md), and [SecurityTesting.md](SecurityTesting.md). Test coverage traces directly to [03_Requirements](../03_Requirements/) — every FR, NFR, AC, and ES has an identifiable home in this testing plan.

> **MVP note (ADR-010) *(added 2026-07-09)*.** At MVP the 12 boundaries are modules in one deployable ([../04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md#adr-010-ship-as-a-modular-monolith-at-mvp-extractable-to-the-12-services-later)), so cross-module calls are **in-process (`public.py`) not REST**, and events run through the in-process dispatcher — the consumer-contract concern below still applies and becomes the guardrail at extraction, when those seams turn into network calls.

## Testing Pyramid

```
        /\
       /  \      E2E / Smoke (few, slow, highest confidence)
      /----\
     /      \    Integration Tests (moderate count, real DB, mocked cross-service calls)
    /--------\
   /          \  Unit Tests (many, fast, isolated business logic)
  /------------\
```

Weighted toward unit tests per [09_Backend/ServiceArchitecture.md](../09_Backend/ServiceArchitecture.md)'s layering, which exists specifically to make business logic (`services/`) unit-testable in isolation.

## Traceability Requirement

Every FR in [03_Requirements/FunctionalRequirements.md](../03_Requirements/FunctionalRequirements.md) and every AC in [AcceptanceCriteria.md](../03_Requirements/AcceptanceCriteria.md) must map to at least one automated test before that requirement can move from "Draft v1" to "Reviewed" — this is the mechanism referenced in [FunctionalRequirements.md](../03_Requirements/FunctionalRequirements.md) "Traceability" and [AcceptanceCriteria.md](../03_Requirements/AcceptanceCriteria.md) "Traceability Note." Test names should reference the ID they verify (e.g., `test_fare_never_below_floor_BR2_AC2`), matching the code-comment convention in [09_Backend/CodingGuidelines.md](../09_Backend/CodingGuidelines.md).

**Business-rule traceability (added 2026-07-03):** every rule marked **V1** in [01_Business/RuleTraceabilityMatrix.md](../01_Business/RuleTraceabilityMatrix.md) must likewise map to at least one test — the matrix is the checklist. This is how a rule silently going unimplemented (the exact gap the ARB review found) is caught by CI rather than in production.

## Consumer-Driven Contract Testing *(added 2026-07-03, review finding M-10)*

With 12 services communicating over REST + 17 domain events, a publisher changing a response or event schema can silently break a consumer — integration tests that fake cross-service clients ([IntegrationTesting.md](IntegrationTesting.md)) do not catch this. Therefore:

- Each **REST** dependency has a consumer-defined contract (Pact-style) the provider verifies in its own pipeline; a provider build fails if it breaks a consumer's expectations.
- Each **event** consumer publishes the schema/fields it relies on; the publishing service verifies additive-only evolution against those expectations ([04_Architecture/EventArchitecture.md](../04_Architecture/EventArchitecture.md) "Consumers must tolerate additive changes") in CI — turning that written discipline into an enforced gate.

## Coverage Priorities (Risk-Based, Not Uniform)

| Priority | Domain | Why |
|---|---|---|
| Highest | Pricing (BR-1 to BR-5), Payments/Commission (BR-6 to BR-8) | Direct financial correctness impact; errors here damage rider/union trust and break-even math ([01_Business/RevenueModel.md](../01_Business/RevenueModel.md)) |
| Highest | Safety (SOS, FR-31/32, BR-13) | Physical safety consequence of a bug |
| High | Union/Partner authorization (BR-9), Driver verification gate (BR-11) | Commercially sensitive, hard to detect misconfiguration without tests |
| Medium | Connectivity resilience (NFR-6, NFR-17, ES-2/3/18/19) | High user-facing impact but more forgiving failure modes than money/safety |
| Standard | Admin/reporting features | Lower consequence of a missed edge case |

## Error Scenario Coverage

Every entry in [03_Requirements/ErrorScenarios.md](../03_Requirements/ErrorScenarios.md) (ES-1 through ES-21) should have a corresponding test asserting the *required behavior*, not just that an error is thrown — e.g., ES-11 (cash receivable exceeds payout balance) must assert the account is flagged for manual review, not merely that some exception occurs.

## Testing Environments

| Environment | Test Types Run |
|---|---|
| Local / CI (per-PR) | Unit, Integration ([10_DevOps/CI-CD.md](../10_DevOps/CI-CD.md) pipeline stages) |
| Staging | Integration, Performance, Security scans, pre-launch Load Testing |
| Production | Smoke tests post-deploy only — no exploratory testing against live financial/safety data |

## Related

- [09_Backend/CodingGuidelines.md](../09_Backend/CodingGuidelines.md) "Testing Expectations"
- [03_Requirements](../03_Requirements/) — the requirement IDs this strategy traces to
