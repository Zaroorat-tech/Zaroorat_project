"""Payout Run — background job in payments-service.

Trigger: Scheduled (Finance cadence)
Purpose: Nets cash receivables against earnings, disburses driver payouts (FR-24). Highest-stakes job — snapshot at start, per-driver transaction, ES-11 exceptions to manual review.

Job rules & idempotency: docs/09_Backend/BackgroundJobs.md.
Scaffold only — NO logic yet (docs/specs/BUILD-ROADMAP.md).
"""
