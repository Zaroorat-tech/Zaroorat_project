"""DriverWentOffline — domain event published by location-service.

Published by: location  |  Consumed by: ride
Purpose: Remove a stale/unreachable driver from dispatch on missed-ping auto-offline (BR-65).

Payload contract + outbox mechanics: docs/04_Architecture/EventArchitecture.md.
Scaffold only — NO logic yet (docs/specs/BUILD-ROADMAP.md).
"""
