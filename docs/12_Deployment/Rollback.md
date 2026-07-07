# Rollback

> Status: Reviewed — 2026-07-02

Concrete rollback procedure, referenced from [10_DevOps/CI-CD.md](../10_DevOps/CI-CD.md) ("Rollback" section), [10_DevOps/Helm.md](../10_DevOps/Helm.md) ("Rollback via Helm"), and [BlueGreen.md](BlueGreen.md).

## Automatic Rollback Trigger

Per [10_DevOps/CI-CD.md](../10_DevOps/CI-CD.md): if post-deploy smoke tests fail, the pipeline automatically re-points traffic to the previous Blue version ([BlueGreen.md](BlueGreen.md)) without requiring human intervention — minimizes the window a broken deploy is live, which matters most for payments-service and safety-service given their consequence profile.

## Manual Rollback

Triggered when an issue is caught *after* automatic smoke tests pass but before/during the bake period (or later, if a subtler bug surfaces) — via `helm rollback <service> <previous-release>` ([10_DevOps/Helm.md](../10_DevOps/Helm.md)), executed by an on-call engineer per [13_Operations/IncidentResponse.md](../13_Operations/IncidentResponse.md).

## Rollback Scope: Application vs. Database

- **Application rollback** (reverting to the previous container image) is fast and low-risk given [BlueGreen.md](BlueGreen.md)'s Blue-still-running design.
- **Database rollback** is deliberately *not* the default response to a bad deploy — per [05_Database/MigrationStrategy.md](../05_Database/MigrationStrategy.md), migrations are additive-first and backward-compatible specifically so an application rollback works *without* needing a database rollback. A database migration rollback (`downgrade()`) is reserved for the rare case where the migration itself, not just the application code, is the problem — and even then, only after confirming no data written under the new schema would be lost or corrupted by reverting.

## What Rollback Does NOT Undo

Rollback reverts code/schema, not business events that already happened — e.g., if a bad pricing-service deploy caused several rides to be quoted an incorrect fare before rollback, those specific rides need a manual dispute-resolution correction ([02_Product/AdminJourney.md](../02_Product/AdminJourney.md) Dispute Handling, using `entry_type: "adjustment"` per [05_Database/DataDictionary.md](../05_Database/DataDictionary.md)), not an attempt to roll back already-completed financial transactions.

## Rollback Testing

Per [Production.md](Production.md) readiness checklist, rollback capability is verified before go-live for each zone, not assumed to work the first time it's actually needed — a rollback path that's never been exercised is not a reliable rollback path.

## Post-Rollback Process

Every rollback (automatic or manual) triggers an incident review per [13_Operations/IncidentResponse.md](../13_Operations/IncidentResponse.md) — a rollback resolves the immediate symptom, not the root cause, and the deploy that triggered it should not be re-attempted until the root cause is understood and fixed.

## Related

- [BlueGreen.md](BlueGreen.md) — the deployment architecture enabling fast rollback
- [10_DevOps/CI-CD.md](../10_DevOps/CI-CD.md), [Helm.md](../10_DevOps/Helm.md) — mechanics
- [13_Operations/IncidentResponse.md](../13_Operations/IncidentResponse.md) — the broader process a rollback triggers
