# Error Scenarios

> Status: Reviewed — 2026-07-02

Catalog of failure modes and required system behavior. Where [AcceptanceCriteria.md](AcceptanceCriteria.md) verifies correct behavior for the happy and near-happy paths, this document is the reference for what "correct" means when something goes wrong. IDs (ES-x).

## Booking Failures

| ID | Scenario | Required Behavior |
|---|---|---|
| ES-1 | No driver available within match-time target | Notify rider explicitly; offer retry or cancellation (FR-12, AC-6) — never leave an indefinite loading state |
| ES-2 | Rider loses connectivity mid-booking, before confirmation | Preserve entered pickup/drop-off/ride-type locally; resume on reconnect without data loss (FR-39) |
| ES-3 | Rider loses connectivity after confirmation, before driver match | System continues matching server-side; app reflects correct state once reconnected, does not create a duplicate booking |
| ES-4 | Driver matched but goes offline/unreachable before accepting | Treat as a rejection; re-dispatch to next driver (FR-11) |
| ES-5 | Rider cancels after driver has already started approaching | Notify driver immediately; apply the cancellation policy in [01_Business/BusinessRules.md](../01_Business/BusinessRules.md) BR-83–BR-89 (fee-liable after the BR-17 grace window), recorded in `ride_service.ride_cancellations` with reason and fee. Only the fee *amounts* remain admin-configured. |

## Pricing Failures

| ID | Scenario | Required Behavior |
|---|---|---|
| ES-6 | Pricing engine fails to return a fare (service error, missing zone config) | Block booking confirmation entirely rather than allow booking with no fare shown — violating BR-1 is worse than a failed booking |
| ES-7 | Calculated fare would fall below a configured zone fare floor | Return the fare floor value, not the raw calculation (BR-2, AC-2) |
| ES-8 | Seasonal/weekend adjustment misconfigured above its allowed bound | System must reject the configuration at admin-entry time, not silently cap it at calculation time — prevents admin from believing a different value is active |

## Payment & Commission Failures

| ID | Scenario | Required Behavior |
|---|---|---|
| ES-9 | UPI payment fails or times out | Fall back to cash payment confirmation flow; trip is not blocked from completing |
| ES-10 | Driver disputes the payment method marked for a trip (claims cash was UPI or vice versa) | Route to Admin dispute queue with trip audit trail (FR-36); do not auto-resolve |
| ES-11 | Driver's cash-commission receivable exceeds their digital payout balance | Flag for manual Finance review (UC-6 exception flow) rather than allow a silent negative balance or blocked payout with no explanation |
| ES-12 | Union payout routing fails (e.g., union bank details invalid) | Hold the affected portion of payout, alert Admin/Finance, do not silently drop or misroute funds |

## Safety Failures

| ID | Scenario | Required Behavior |
|---|---|---|
| ES-13 | SOS triggered with no connectivity at all (not even intermittent) | Queue locally, retry transmission continuously in the background; surface a clear "sent when reconnected" state to the user so they aren't misled into thinking it failed silently |
| ES-14 | Live trip sharing link fails to load for the recipient | Provide a fallback (e.g., SMS with trip details) rather than a broken/blank experience for someone checking on a rider's safety |
| ES-15 | Driver verification data found to be fraudulent after activation | Immediate deactivation capability from Admin console; all completed trips remain in the audit trail for investigation |

## Matching & Dispatch Failures

| ID | Scenario | Required Behavior |
|---|---|---|
| ES-16 | Multiple riders matched to the same driver due to a race condition | System must guarantee at-most-one active assignment per driver at a time; second assignment attempt must fail cleanly and re-dispatch |
| ES-17 | Driver's app crashes mid-trip | Trip state persists server-side; driver can resume from last known state on app relaunch |

## Connectivity-Specific Failures (Hill-Station Zones)

| ID | Scenario | Required Behavior |
|---|---|---|
| ES-18 | Extended connectivity loss (multiple minutes) during an active tourist-corridor trip | Trip continues locally; status updates and location queue and batch-sync on reconnect; SOS remains the one path that retries continuously (ES-13) |
| ES-19 | Rider or driver app cannot reach the backend at all when opening the app in a low-coverage area | Show a clear "no connection" state distinct from "no drivers available" — these must not be conflated, or riders will misdiagnose a network issue as a supply issue |

## Union & Zone Configuration Failures

| ID | Scenario | Required Behavior |
|---|---|---|
| ES-20 | Admin attempts to set a fare floor for a zone with no agreement on file | Block the action (BR-9, AC-12); do not allow an "emergency override" without an explicit, logged exception process |
| ES-21 | Union agreement expires or is terminated | Zone fare floor and driver attribution tied to that union must be reviewed and explicitly updated, not left silently stale |

## Review Note

This catalog should grow as real incidents occur post-launch — treat it as a living document per [01_Business/RiskAnalysis.md](../01_Business/RiskAnalysis.md) risk review cadence, not a one-time exercise.
