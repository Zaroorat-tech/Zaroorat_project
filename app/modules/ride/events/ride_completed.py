"""RideCompleted — domain event published by ride-service.

Published by: ride  |  Consumed by: payments, notification, admin-gateway
Purpose: Trigger commission calculation; send receipt; update analytics.

Payload contract + outbox mechanics: docs/04_Architecture/EventArchitecture.md.
Scaffold only — NO logic yet (docs/specs/BUILD-ROADMAP.md).
"""
