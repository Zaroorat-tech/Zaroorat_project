"""SOS Escalation Timeout — background job in safety-service.

Trigger: Event-driven
Purpose: Escalate if an SOS alert isn't acknowledged within the NFR-7 target (repeat/secondary channel).

Job rules & idempotency: docs/09_Backend/BackgroundJobs.md.
Scaffold only — NO logic yet (docs/specs/BUILD-ROADMAP.md).
"""
