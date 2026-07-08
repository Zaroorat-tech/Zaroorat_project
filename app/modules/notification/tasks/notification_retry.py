"""Notification Retry — background job in notification-service.

Trigger: Event-driven with backoff
Purpose: Push-then-SMS fallback delivery attempts (NFR-18).

Job rules & idempotency: docs/09_Backend/BackgroundJobs.md.
Scaffold only — NO logic yet (docs/specs/BUILD-ROADMAP.md).
"""
