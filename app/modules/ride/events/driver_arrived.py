"""DriverArrived — domain event published by ride-service.

Published by: ride  |  Consumed by: notification
Purpose: Notify rider 'your driver has arrived' — distinct from acceptance.

Payload contract + outbox mechanics: docs/04_Architecture/EventArchitecture.md.
Scaffold only — NO logic yet (docs/specs/BUILD-ROADMAP.md).
"""
