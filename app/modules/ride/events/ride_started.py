"""RideStarted — domain event published by ride-service.

Published by: ride  |  Consumed by: safety, admin-gateway
Purpose: Enable live tracking/sharing; update the live map.

Payload contract + outbox mechanics: docs/04_Architecture/EventArchitecture.md.
Scaffold only — NO logic yet (docs/specs/BUILD-ROADMAP.md).
"""
