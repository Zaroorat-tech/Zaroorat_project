"""DriverDeactivated — domain event published by driver-service.

Published by: driver  |  Consumed by: ride, partner
Purpose: Remove from dispatch pool immediately; update union driver count. Also fired by the vehicle-document-expiry job (BR-67, BR-68).

Payload contract + outbox mechanics: docs/04_Architecture/EventArchitecture.md.
Scaffold only — NO logic yet (docs/specs/BUILD-ROADMAP.md).
"""
