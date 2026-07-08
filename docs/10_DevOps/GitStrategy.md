# Git Strategy

> Status: Reviewed — 2026-07-02

Branching, commit, and versioning conventions across the monorepo(s) — backend services ([09_Backend/FolderStructure.md](../09_Backend/FolderStructure.md)) and frontend apps ([08_Frontend/FolderStructure.md](../08_Frontend/FolderStructure.md)).

## Branching Model

Trunk-based development with short-lived feature branches — appropriate for a small founding engineering team (per [01_Business/BRD.md](../01_Business/BRD.md) Stakeholders) where long-lived branches would create more coordination overhead than value at this scale.

```
main            — always deployable, protected, requires PR + review
feature/*       — short-lived, branched from main, merged via PR
hotfix/*         — urgent production fixes, expedited review
```

No separate `develop` branch — `main` is kept deployable at all times via CI gating ([CI-CD.md](CI-CD.md)), consistent with the zero-downtime deployment principle in [04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md).

## Commit Conventions

Conventional Commits format (`feat:`, `fix:`, `chore:`, `docs:`) — enables automated changelog generation and makes it easy to scan history for the kind of change, especially relevant across the 12 module boundaries where a reviewer needs to quickly understand blast radius.

## PR Requirements

- At least one reviewer approval for any change.
- **Two reviewers required** for changes touching pricing, payments, or safety-service logic — matches the extra-scrutiny rule already established in [05_Database/MigrationStrategy.md](../05_Database/MigrationStrategy.md) for financial/audit-table migrations, applied consistently to code changes in the same domains.
- CI must pass (tests, type-check, lint — see [CI-CD.md](CI-CD.md)) before merge; no merging with a red build, no `--no-verify`.

## Versioning

Each service in [04_Architecture/Microservices.md](../04_Architecture/Microservices.md) is versioned and deployed independently (matches the "independently deployable" principle in [09_Backend](../09_Backend/)) — there is no single monorepo-wide version number; each service's Docker image is tagged with its own semantic version + git SHA.

## Monorepo Structure

Backend services and frontend apps live in separate repositories (or separate top-level directories within one repo, TBD based on team size) — but in either case, cross-cutting documentation changes (this `docs/` tree) live in a location visible to both, since architecture/business decisions here govern both frontend and backend work.

## Tagging & Releases

Git tags mark what's actually deployed to production for each service (`ride-service-v1.2.0`), traceable back to [02_Product/ReleasePlan.md](../02_Product/ReleasePlan.md) release milestones — particularly important for the Release 2.0 tourist-corridor launch, where "what exact code was live before May 1" needs to be unambiguous.

## Related

- [CI-CD.md](CI-CD.md) — what runs on every PR and merge
- [09_Backend/CodingGuidelines.md](../09_Backend/CodingGuidelines.md) — review expectations this policy enforces
