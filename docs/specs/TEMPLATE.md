# Feature Spec — <Feature Name>

> Status: Draft · Feature ID: FEAT-XX · Version: 0.1 · Owner: — · Last updated: YYYY-MM-DD

<!--
COMPOSITION RULE (see specs/README.md): link to the horizontal docs by ID + relative path.
Do NOT restate business rules, API contracts, or schema here — reference them.
Legend for each section below:
  [FRESH]  = write feature-specific content here
  [LINK]   = point to the authoritative horizontal doc(s); summarize only what's needed to read this spec
If you need a rule/endpoint/table that doesn't exist, add it to the horizontal doc + RuleTraceabilityMatrix FIRST, then link it.
-->

## 1. Problem Statement  ·  [FRESH]
What problem exists, why it matters, and what happens if we don't solve it. Feature-framed, 3–5 sentences.

## 2. Goals & Scope  ·  [FRESH]
- **Primary goal / business goal:** …
- **In scope (V1):** …
- **Out of scope / deferred:** … (cite the Phase in [RuleTraceabilityMatrix.md](../../01_Business/RuleTraceabilityMatrix.md) — don't silently omit)
- **Actors:** … (link [02_Product](../../02_Product/) journeys)

## 3. Functional Requirements  ·  [LINK]
The FR-x this feature implements, by ID → [FunctionalRequirements.md](../../03_Requirements/FunctionalRequirements.md). One line each on how they apply here; no restatement.

## 4. Non-Functional Requirements  ·  [LINK]
The NFR-x budgets this feature must meet → [NonFunctionalRequirements.md](../../03_Requirements/NonFunctionalRequirements.md). State the concrete target per NFR (e.g., "NFR-1 booking < 2s") — these become validation gates.

## 5. Business Rules  ·  [LINK]
The BR-x this feature enforces → [BusinessRules.md](../../01_Business/BusinessRules.md). Confirm each is **V1** in [RuleTraceabilityMatrix.md](../../01_Business/RuleTraceabilityMatrix.md); flag any P2/Future explicitly.

## 6. Design & Data Flow  ·  [LINK]
- Services touched → [Microservices.md](../../04_Architecture/Microservices.md) / [LLD.md](../../04_Architecture/LLD.md)
- Sequence → [SequenceDiagrams.md](../../04_Architecture/SequenceDiagrams.md) (UC ref) · Data flow → [DataFlow.md](../../04_Architecture/DataFlow.md)
- Events → [EventArchitecture.md](../../04_Architecture/EventArchitecture.md)

## 7. API Contracts  ·  [LINK]
Endpoints this feature exposes/consumes → [06_APIs](../../06_APIs/). List method + path + the ZRT-xxxx errors; link the spec, don't copy the payloads.

## 8. Database  ·  [LINK]
Tables read/written → [Schema.md](../../05_Database/Schema.md) · indexes → [IndexStrategy.md](../../05_Database/IndexStrategy.md). Note any table this feature is the primary writer of. New tables must already exist in Schema.md.

## 9. Constraints & Assumptions  ·  [FRESH]
Constraints (e.g., "no cross-service FK", "must use outbox for events", ADR references) and assumptions (e.g., "Redis GEO available"). Link the ADR when a constraint is a decision.

## 10. Edge Cases & Error Handling  ·  [LINK + FRESH]
The ES-x that apply → [ErrorScenarios.md](../../03_Requirements/ErrorScenarios.md), plus any feature-specific edge case not yet catalogued (add it to ErrorScenarios.md if it's real).

## 11. Testing & Validation  ·  [FRESH]
How this feature is verified per [TestingStrategy.md](../../11_Testing/TestingStrategy.md): unit/integration/contract/E2E focus, the BR-level tests required, and any chaos/security test for money/safety paths.

## 12. Acceptance Criteria  ·  [FRESH]
Numbered, testable, feature-level. Each should map to an AC-x in [AcceptanceCriteria.md](../../03_Requirements/AcceptanceCriteria.md) where one exists, or define a new one. This is the "done" contract.

## 13. Task Breakdown  ·  [FRESH]
Small, independently buildable tasks (T-1, T-2, …), each tracing to the section/ID it satisfies. This is what gets handed to a developer or Claude Code, one at a time.

---

### Optional sections (add for high-risk features: payments, auth, matching, safety)
- **Security** → [07_Security](../../07_Security/) (RBAC role, IDOR checks, encryption, audit)
- **Performance** → [CapacityModel.md](../../04_Architecture/CapacityModel.md) load budget
- **Dependencies** → external services (gateway, SMS, maps, FCM) + internal services
- **Risks** → link [RiskAnalysis.md](../../01_Business/RiskAnalysis.md) / [ThreatModel.md](../../07_Security/ThreatModel.md)
- **Definition of Done** → the per-feature DoD from [README.md](README.md)
