"""Stale Ride Cleanup — background job in ride-service.

Trigger: Scheduled
Purpose: Flags/closes rides stuck in an intermediate state beyond expected duration (operational hygiene).

Job rules & idempotency: docs/09_Backend/BackgroundJobs.md.
Scaffold only — NO logic yet (docs/specs/BUILD-ROADMAP.md).
"""
