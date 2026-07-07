# Runbooks

> Status: Reviewed — 2026-07-02

Step-by-step operational procedures for common Ops scenarios — where [IncidentResponse.md](IncidentResponse.md) defines the *process* for handling incidents, this document provides the specific *steps* for the scenarios that recur often enough to warrant a written procedure. Referenced from [Production.md](../12_Deployment/Production.md) as day-to-day operational guidance.

## Runbook: SOS Alert Received

```
1. Acknowledge the alert (target: <60s, NFR-7) — see 13_Operations/Alerts.md P0 handling
2. Open the trip's audit trail (06_APIs/AdminAPI.md GET /admin/rides/{id}/audit-trail)
3. Attempt to contact rider and/or driver via in-app channel / phone if available
4. If genuine emergency: follow escalation procedure to local emergency services (procedure to be finalized with Legal/local authorities, tracked as an open item)
5. If false alarm: confirm with rider/driver, log resolution, do NOT penalize the user for triggering it — see 07_Security/ThreatModel.md false-negative-averse principle
6. Log outcome; if a pattern of false alarms emerges from one account, review (not punish) per abuse-pattern monitoring
```

## Runbook: Driver Verification Queue Backlog

```
1. Check queue depth and oldest pending submission age (06_APIs/AdminAPI.md GET /admin/drivers/verification-queue)
2. If backlog risks breaching the 48-hour onboarding target (00_Project_Overview/Goals.md), prioritize oldest submissions first
3. If backlog is structural (queue growing faster than review capacity), escalate to Ops leadership for staffing — this is a capacity problem, not something an individual reviewer can runbook their way out of
```

## Runbook: Suspected Fraudulent Driver

```
1. Verify the suspicion against available evidence (document review, ride pattern anomalies, rider complaints)
2. If confirmed or high-confidence: immediately deactivate via 06_APIs/DriverAPI.md PATCH /drivers/{id}/verification (ES-15)
3. Notify affected riders if any completed/active trips are impacted
4. Log the action and rationale (07_Security/AuditLogs.md)
5. If union-affiliated, notify the union per 01_Business/BusinessWorkflow.md relationship-management process
```

## Runbook: Cash Receivable Exceeds Payout Balance (ES-11)

```
1. Review the flagged driver account (06_APIs/WalletAPI.md payout run flagged_for_review output)
2. Confirm the receivable is legitimate (not a data/calculation error) by reviewing the underlying rides' audit trails
3. Contact the driver to arrange settlement (partial withhold from future payouts, or direct collection, per Finance policy)
4. Do not process a negative-balance payout automatically — this always requires human judgment per 09_Backend/BackgroundJobs.md Payout Run design
```

## Runbook: Fare Floor Configuration Request from a Union

```
1. Confirm a signed or pilot union agreement exists (01_Business/BusinessWorkflow.md Section 1) — do not proceed without this
2. Union & Partner Manager creates/updates the union agreement with fare_floor_authorized = true (06_APIs/AdminAPI.md POST /admin/unions/{id}/agreements)
3. Pricing Admin configures the actual fare floor value (PUT /admin/zones/{zone_id}/fare-floor) — this will fail with ZRT-5001 if step 2 wasn't completed first, which is the intended safety check (BR-9)
4. Monitor ride volume/driver feedback in the zone for 2-4 weeks per 01_Business/BusinessWorkflow.md Section 4
```

## Runbook: Dispute Resolution

```
1. Open the dispute from the queue (02_Product/AdminJourney.md Dispute Handling Journey)
2. Review the full trip audit trail (BR-14)
3. Determine resolution category: fare adjustment, refund, warning, account action
4. If fare/commission adjustment: apply via the ledger's entry_type: "adjustment" mechanism, never a direct edit (05_Database/AuditTables.md)
5. If union-affiliated driver and the dispute concerns fare/commission terms, loop in the union per their agreement
6. Log resolution and close
```

## Runbook Maintenance

Runbooks are living documents — updated whenever [IncidentResponse.md](IncidentResponse.md) post-incident reviews surface a gap or a better procedure, and reviewed whenever the underlying API/process they reference changes (e.g., a runbook referencing `06_APIs/AdminAPI.md` should be checked when that API changes).

## Related

- [IncidentResponse.md](IncidentResponse.md) — the broader process these runbooks operate within
- [Alerts.md](Alerts.md) — what triggers the SOS and other alert-driven runbooks
- [02_Product/AdminJourney.md](../02_Product/AdminJourney.md) — the UI flows these runbooks walk through
