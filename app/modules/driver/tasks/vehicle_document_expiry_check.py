"""Vehicle Document Expiry Check — background job in driver-service.

Trigger: Scheduled (daily)
Purpose: Checks driver_documents.expiry_date; forces the driver offline and fires DriverDeactivated on lapse (BR-67, BR-68).

Job rules & idempotency: docs/09_Backend/BackgroundJobs.md.
Scaffold only — NO logic yet (docs/specs/BUILD-ROADMAP.md).
"""
