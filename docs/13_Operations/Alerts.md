# Alerts

> Status: Reviewed — 2026-07-02

Alert routing policy implementing the P0/P1/P2 tiers defined in [12_Deployment/Monitoring.md](../12_Deployment/Monitoring.md) — this document covers *who gets paged and how*, where Monitoring.md covers *what's measured*.

## Alert Tiers and Routing

| Tier | Examples | Routing | Response Time Target |
|---|---|---|---|
| **P0** | SOS unacknowledged approaching NFR-7's 60s target, Payout Run failure, payments-service error-rate spike, full service outage | Immediate page to on-call engineer (phone call + push, not just Slack) | Acknowledge within 5 minutes |
| **P1** | Booking latency regression (NFR-1), match-time regression (NFR-3), a single zone's connectivity-resilience failing repeatedly | Page during business hours; queued overnight unless compounding | Acknowledge within 1 hour (business hours) |
| **P2** | Gradual performance drift, notification delivery-rate dips, non-critical dependency warnings | Ticket/dashboard only, reviewed in regular ops cadence | Reviewed within 1 business day |

## On-Call Rotation

A defined on-call rotation covers P0/P1 alerts at all times — given [00_Project_Overview/Vision.md](../00_Project_Overview/Vision.md) treats safety as foundational, SOS-related alerting cannot have gaps in coverage, including nights/weekends when tourist-corridor trips are still in progress.

## Escalation Path

If a P0 alert isn't acknowledged within its target window, it escalates automatically to a secondary on-call and then to engineering leadership — no P0 alert is allowed to go unacknowledged indefinitely due to a single missed page.

## SOS-Specific Alert Handling

Per [07_Security/ThreatModel.md](../07_Security/ThreatModel.md) "SOS Spoofing or Suppression" design principle (false-negative-averse), an SOS alert is never suppressed or de-duplicated aggressively — even a burst of SOS events from the same trip (e.g., due to retry behavior, FR-32) is surfaced clearly to the on-call responder rather than collapsed into a single notification that could hide a genuine escalation.

## Alert Fatigue Prevention

P2-tier items are deliberately routed away from paging channels — a system that pages on every minor anomaly trains responders to ignore pages, which is the exact failure mode that would make a genuine P0 (like an unacknowledged SOS) dangerous to miss. Alert thresholds are tuned to minimize false P0/P1 positives without weakening the SOS/financial-integrity guarantees.

## Related

- [12_Deployment/Monitoring.md](../12_Deployment/Monitoring.md) — what triggers these alerts
- [IncidentResponse.md](IncidentResponse.md) — what happens after an alert is acknowledged
