"""OTP Expiry Sweep — background job in identity-service.

Trigger: Scheduled
Purpose: Housekeeping cleanup of expired otp_requests past expires_at (BR-77) — table hygiene, not correctness.

Job rules & idempotency: docs/09_Backend/BackgroundJobs.md.
Scaffold only — NO logic yet (docs/specs/BUILD-ROADMAP.md).
"""
