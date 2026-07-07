# Incident Response

> Status: Reviewed — 2026-07-02

Process triggered by a P0/P1 alert ([Alerts.md](Alerts.md)) or a manual rollback ([12_Deployment/Rollback.md](../12_Deployment/Rollback.md) "Post-Rollback Process"), and referenced from [07_Security/Secrets.md](../07_Security/Secrets.md) ("Incident Response") for security-specific incidents.

## Incident Severity Classification

| Severity | Definition | Examples |
|---|---|---|
| **SEV-1** | Safety risk, financial-integrity risk, or full platform outage | Unacknowledged SOS, commission miscalculation affecting multiple drivers, ride-service down |
| **SEV-2** | Significant degradation, single-zone or single-feature impact | Tourist-corridor booking failing while Srinagar is fine, payout delay |
| **SEV-3** | Minor, contained impact | Notification delivery delay, admin dashboard slowness |

## Incident Response Steps

```
1. Detect (alert per Alerts.md, or manual report)
2. Acknowledge (on-call, within tier's response target)
3. Assess severity (SEV-1/2/3 above) and declare incident if SEV-1/2
4. Mitigate (rollback per 12_Deployment/Rollback.md, feature flag, manual workaround)
5. Communicate (internal stakeholders; affected riders/drivers if applicable, via Notifications)
6. Resolve (confirm the mitigation actually fixed the issue, not just silenced the alert)
7. Post-Incident Review (root cause, action items, no-blame per below)
```

## SOS Incident Handling (Highest Priority)

An unacknowledged or delayed SOS is always at least SEV-1, regardless of whether it turns out to be a false alarm — per [07_Security/ThreatModel.md](../07_Security/ThreatModel.md), the cost of investigating a false positive is far lower than the cost of a missed genuine emergency, so incident response treats every SOS escalation with the same urgency until confirmed otherwise.

## Financial Incident Handling

A commission/payout miscalculation incident (BR-7, BR-8 violation) requires, beyond the standard steps above: identifying every affected ride/driver (using the audit trail per [05_Database/AuditTables.md](../05_Database/AuditTables.md)), and issuing corrections via the `entry_type: "adjustment"` mechanism ([05_Database/DataDictionary.md](../05_Database/DataDictionary.md)) rather than a silent database edit — every correction remains traceable, matching the append-only ledger principle.

## Post-Incident Review

- Conducted for every SEV-1 and SEV-2 incident, within a few business days while details are fresh.
- **Blameless** — focused on process and system gaps, not individual fault, so engineers report and escalate issues honestly rather than hiding near-misses.
- Produces concrete action items (e.g., a missing test case per [11_Testing/TestingStrategy.md](../11_Testing/TestingStrategy.md), a monitoring gap per [12_Deployment/Monitoring.md](../12_Deployment/Monitoring.md)) with owners and deadlines, tracked to completion, not just documented and forgotten.

## Union/Business Communication

If an incident affects a specific union's drivers or zone (e.g., a fare-floor misconfiguration), Business Development is looped in per [01_Business/BusinessWorkflow.md](../01_Business/BusinessWorkflow.md) — technical incident response and union-relationship management run in parallel, since a purely technical fix without business communication risks damaging a partnership that took real negotiation to establish.

## Related

- [Alerts.md](Alerts.md) — what triggers this process
- [12_Deployment/Rollback.md](../12_Deployment/Rollback.md) — a common mitigation step
- [DisasterRecovery.md](DisasterRecovery.md) — the escalation path for the most severe infrastructure incidents
