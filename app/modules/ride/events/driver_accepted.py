"""DriverAccepted — domain event published by ride-service.

Published by: ride  |  Consumed by: notification, safety
Purpose: Notify rider/driver; enable trip-share session creation (formerly RideMatched, BR-56).

Payload contract + outbox mechanics: docs/04_Architecture/EventArchitecture.md.
Scaffold only — NO logic yet (docs/specs/BUILD-ROADMAP.md).
"""
