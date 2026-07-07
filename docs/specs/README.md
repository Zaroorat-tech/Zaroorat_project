# Feature Specs — Spec-Driven Development

> Status: Authored 2026-07-04

This folder holds **vertical, per-feature specifications** for Zaroorat. They sit on top of the **horizontal, system-level** documentation in the rest of `docs/` (business → architecture → database → API → security), which is organized by discipline. A feature spec pulls the relevant slices of that horizontal set into one place and adds the things that only exist per feature.

## The core rule: compose, do not duplicate

A feature spec is a **thin composition layer**. It must **link** to the authoritative horizontal docs by ID and relative path — it must **not restate** business rules, API contracts, or schema, because two copies drift and reintroduce exactly the class of inconsistency the architecture review spent six rounds removing.

| Written fresh in the feature spec | Linked out to horizontal docs |
|---|---|
| Problem statement, goals, scope (feature-framed) | Business rules → [BusinessRules.md](../01_Business/BusinessRules.md) (by BR-x) |
| Task breakdown | Functional/NFR → [03_Requirements](../03_Requirements/) (by FR-x/NFR-x) |
| Feature-level acceptance criteria | API contracts → [06_APIs](../06_APIs/) |
| Validation checklist & Definition of Done | Schema/index → [05_Database](../05_Database/) |
| Traceability roll-up (which IDs this feature owns) | Scope/Phase → [RuleTraceabilityMatrix.md](../01_Business/RuleTraceabilityMatrix.md) |

If a feature needs a rule/endpoint/table that does not exist yet, **add it to the horizontal doc first** (and to the traceability matrix), then link it — never invent it inline.

## The workflow

```
spec → review → design → design-review → tasks → build → validate → deploy
```

Zaroorat is unusual: the **spec / design / review** stages are already done at the *system* level (BRD/PRD, HLD/LLD, schema, API, ADRs — plus a completed architecture-review remediation, see [ReviewRemediationLog.md](../ReviewRemediationLog.md)). What each feature still needs is the **vertical slice + tasks + build + validate** loop. A feature spec is where that happens.

### Stage gates

| Stage | Gate to pass | Owner |
|---|---|---|
| **Spec** | All 10 mandatory sections filled; every referenced ID resolves to a real doc | Author |
| **Spec review** | Ambiguities and edge cases closed; scope agreed against the traceability matrix; no rule/table/endpoint referenced that doesn't exist | Product + Tech Lead |
| **Design** | Feature maps onto existing services/schema; new artifacts (if any) landed in horizontal docs first | Tech Lead |
| **Design review** | Concurrency, failure modes, and NFR budgets checked; matches ADRs | Reviewers |
| **Tasks** | Design broken into small, independently buildable tasks, each tracing to a task ID | Author |
| **Build** | Each task implemented against the spec; contract/BR tests written (see [TestingStrategy.md](../11_Testing/TestingStrategy.md)) | Dev / Claude Code |
| **Validate** | Every acceptance criterion passes; edge cases (ES-x) behave as required; NFR budgets met | QA |

### Spec lifecycle status

Every `SPEC.md` carries a status line, advanced only when its gate passes:

`Draft → In Review → Approved → In Build → Validated → Done`

## Definition of Done (per feature)

A feature is Done when **all** hold:

- Every acceptance criterion in the spec passes (functional + API + integration).
- Every edge case (ES-x) in the spec behaves as its Required Behavior states.
- Relevant NFR budgets are met and measured (not assumed) — e.g., NFR-1 booking < 2s, NFR-4 fare < 500ms.
- Every **V1** business rule the spec claims (per [RuleTraceabilityMatrix.md](../01_Business/RuleTraceabilityMatrix.md)) has at least one passing test (BR-level traceability, [TestingStrategy.md](../11_Testing/TestingStrategy.md)).
- Money/safety controls have their dedicated tests (outbox no-loss, webhook idempotency, SOS, maker-checker where applicable — [SecurityTesting.md](../11_Testing/SecurityTesting.md)).
- The horizontal docs the spec composes are consistent with what shipped (no drift introduced).

## How to author a new feature spec

1. Copy [TEMPLATE.md](TEMPLATE.md) to `docs/specs/<feature>/SPEC.md`.
2. Use [RuleTraceabilityMatrix.md](../01_Business/RuleTraceabilityMatrix.md) + the FR/UC/ES IDs to find the slice of BR/FR/API/schema this feature owns, and link them.
3. Write the fresh sections (problem, scope, tasks, acceptance criteria, validation).
4. Run the spec through the gates above before any build task starts.

## Feature index

| Feature | Spec | Status |
|---|---|---|
| Ride booking (request → dispatch → trip → close) | [ride-booking/SPEC.md](ride-booking/SPEC.md) | Approved (pilot) |
| Auth & onboarding | [auth-onboarding/SPEC.md](auth-onboarding/SPEC.md) | In Review *(review-gated 2026-07-07)* |
| Payments & commission | [payments-commission/SPEC.md](payments-commission/SPEC.md) | In Review *(review-gated 2026-07-07)* |
| Driver verification | [driver-verification/SPEC.md](driver-verification/SPEC.md) | In Review *(review-gated 2026-07-07)* |
| Trust & safety (SOS / trip-share) | [trust-safety/SPEC.md](trust-safety/SPEC.md) | In Review *(review-gated 2026-07-07)* |
| Pricing & zone config (admin) | [pricing-zone-config/SPEC.md](pricing-zone-config/SPEC.md) | In Review *(review-gated 2026-07-07)* |

Suggested next pilots after ride-booking: **payments & commission** (highest correctness stakes) and **auth & onboarding** (unblocks everything else). All six feature specs now exist as drafts; each still needs to pass the **Spec review** gate above before any build task starts.
