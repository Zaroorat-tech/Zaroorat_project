# Contributing — branch & build workflow

> Status: Authored 2026-07-07

How we build Zaroorat: **one task → one branch → one PR into `main`.** Tasks are defined in the
per-feature build sub-plans (`docs/specs/<feature>/T-*.build.md`) and mapped to branch names in
[docs/specs/BUILD-ROADMAP.md](specs/BUILD-ROADMAP.md).

## Branch model

```
main                         ← always green; every merge is a completed task
 ├─ feat/<feature>-t<NN>-<slug>
 ├─ feat/<feature>-t<NN>-<slug>
 └─ fix/<short-slug>         ← bug fixes outside the task flow
```

- **`main`** is protected and always deployable. No direct commits.
- **One branch per build task.** Branch name = the exact string in the roadmap, e.g.
  `feat/ride-booking-t01-ride-service-skeleton`.
- Prefixes: `feat/` (a build task), `fix/` (bug), `chore/` (tooling/deps), `docs/` (docs only).

## Naming

```
feat/<feature>-t<NN>-<slug>
      │         │    └ short kebab summary (from the roadmap)
      │         └ zero-padded task number (t01, t02, …)
      └ feature folder under docs/specs/ (ride-booking, auth-onboarding, …)
```

The authoritative list of every task's branch name is [BUILD-ROADMAP.md](specs/BUILD-ROADMAP.md).
Don't invent names — copy the row.

## Task workflow

1. **Pick the next task** from [BUILD-ROADMAP.md](specs/BUILD-ROADMAP.md) (respect the recommended build order).
2. **Read its build MD** — `docs/specs/<feature>/T-<n>.build.md` (Scope · Steps · Definition of Done · Traceability).
3. **Branch off `main`:** `git switch -c feat/<feature>-t<NN>-<slug>`.
4. **Build only that task.** Stay inside the module's file-per-layer boundaries
   ([README.md](../README.md) · [09_Backend/FolderStructure.md](09_Backend/FolderStructure.md)); call other
   modules only through their `public.py`.
5. **Tests** per the task's DoD and [11_Testing/TestingStrategy.md](11_Testing/TestingStrategy.md).
6. **Commit** in that task's scope (see message format below).
7. **PR into `main`.** The DoD in the build MD is the review checklist. Squash-merge, delete the branch.

## Commit messages

```
<type>(<feature>): <task id> — <what changed>

Refs: docs/specs/<feature>/T-<n>.build.md
```

Example: `feat(ride-booking): T-1 — rides + ride_state_transitions schema & repository`.

- `type` ∈ `feat | fix | chore | docs | test | refactor`.
- One logical task per PR. Keep `main` releasable at every merge.

## Definition of Done (per task)

A task's branch may merge only when its build MD's **Definition of Done** holds **and**:

- Layer boundaries respected (no cross-module imports except via `public.py`; no cross-schema FKs).
- The horizontal docs it composes are unchanged (no drift) — see [specs/README.md](specs/README.md).
- Tests for the task's V1 business rules pass ([11_Testing/TestingStrategy.md](11_Testing/TestingStrategy.md)).

Feature-level Done is defined in [specs/README.md](specs/README.md#definition-of-done-per-feature).
