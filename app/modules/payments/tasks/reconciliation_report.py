"""Reconciliation Report — background job in payments-service.

Trigger: Scheduled (daily/weekly)
Purpose: Feeds GET /wallet/reconciliation-report (WalletAPI.md).

Job rules & idempotency: docs/09_Backend/BackgroundJobs.md.
Scaffold only — NO logic yet (docs/specs/BUILD-ROADMAP.md).
"""
