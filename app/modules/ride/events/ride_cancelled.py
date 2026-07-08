"""RideCancelled — domain event published by ride-service.

Published by: ride  |  Consumed by: notification, admin-gateway
Purpose: Notify affected party (carries cancellation_reason, BR-88); update analytics.

Payload contract + outbox mechanics: docs/04_Architecture/EventArchitecture.md.
Scaffold only — NO logic yet (docs/specs/BUILD-ROADMAP.md).
"""
