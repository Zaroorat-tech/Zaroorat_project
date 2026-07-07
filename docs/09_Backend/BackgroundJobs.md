# Background Jobs

> Status: Reviewed — 2026-07-02

Scheduled and async job processing, referenced by [01_Business/BusinessWorkflow.md](../01_Business/BusinessWorkflow.md) Section 9 (payout cycle) and [04_Architecture/LLD.md](../04_Architecture/LLD.md) (payments-service payout processor).

## Job Categories

| Job | Service | Trigger | Purpose |
|---|---|---|---|
| Payout Run | payments-service | Scheduled (cadence per Finance decision, [01_Business/CommissionModel.md](../01_Business/CommissionModel.md)) | Nets cash receivables against earnings, disburses driver payouts (FR-24) |
| Driver Match Timeout | ride-service | Event-driven (timer per ride request) | Re-dispatch or fail gracefully if no driver accepts within the window (FR-11, FR-12) |
| SOS Escalation Timeout | safety-service | Event-driven | If an SOS alert isn't acknowledged within the NFR-7 target, escalates (e.g., repeat notification, secondary alert channel) |
| Notification Retry | notification-service | Event-driven with backoff | Push-then-SMS fallback delivery attempts (NFR-18) |
| Reconciliation Report | payments-service | Scheduled (daily/weekly per Finance need) | Feeds [06_APIs/WalletAPI.md](../06_APIs/WalletAPI.md) `GET /wallet/reconciliation-report` |
| Backup Verification | Platform-level (not per-service) | Scheduled quarterly | Implements [05_Database/BackupStrategy.md](../05_Database/BackupStrategy.md) restore testing |
| Stale Ride Cleanup | ride-service | Scheduled | Flags/closes rides stuck in an intermediate state beyond an expected duration (operational hygiene, surfaces to Admin per [02_Product/AdminJourney.md](../02_Product/AdminJourney.md) live monitoring) |
| Vehicle Document Expiry Check | driver-service | Scheduled (daily) | Checks `driver_documents.expiry_date` for `vehicle_registration`/`insurance`; forces the driver offline and fires `DriverDeactivated` on lapse (BR-67, BR-68) |
| OTP Expiry Sweep | identity-service | Scheduled | Housekeeping cleanup of expired `otp_requests` rows past their `expires_at` (BR-77) — not required for correctness (expiry is checked at verify-time regardless), just table hygiene |

## Job Infrastructure

Scheduled jobs use a standard task queue/scheduler appropriate to the FastAPI/Python stack (e.g., Celery-class or a lighter async task runner, final selection tracked in [10_DevOps](../10_DevOps/)) — not cron scripts triggered outside the application's observability, since job failures (especially Payout Run) must be visible in the same monitoring as the rest of the platform ([12_Deployment/Monitoring.md](../12_Deployment/Monitoring.md)).

## Idempotency and Retry

Every job is designed to be safely re-run — e.g., a Payout Run that partially fails and retries must not double-pay a driver already paid in the failed attempt. This mirrors the idempotency discipline required at the API layer (NFR-6, FR-39) — background jobs are just as capable of causing financial or operational harm from a naive retry as a duplicated API request.

## Payout Run — Highest-Stakes Job

Given the direct financial consequences, Payout Run:

1. Runs against a snapshot of eligible earnings/receivables at job start (no read of in-flight data mid-run).
2. Writes results to `payout_runs` ([05_Database/Schema.md](../05_Database/Schema.md)) within a transaction per driver, so a failure partway through a batch doesn't leave one driver half-paid.
3. Flags exceptions (ES-11 — receivable exceeds balance) for manual review rather than failing the entire batch or silently skipping.
4. Is never triggered by a client-facing API call directly — only by the scheduler or an explicit admin-gateway-authorized manual trigger ([06_APIs/WalletAPI.md](../06_APIs/WalletAPI.md) `POST /wallet/payouts/run`), both of which are logged ([07_Security/AuditLogs.md](../07_Security/AuditLogs.md)).

## Monitoring & Alerting

Job failures — especially Payout Run and SOS Escalation Timeout — must page/alert Ops immediately, not wait for the next scheduled run to silently retry ([13_Operations/Alerts.md](../13_Operations/Alerts.md)).

## Related

- [Caching.md](Caching.md) — a different category of background-adjacent infrastructure (invalidation vs. jobs)
- [04_Architecture/EventArchitecture.md](../04_Architecture/EventArchitecture.md) — the event-driven triggers many of these jobs react to
