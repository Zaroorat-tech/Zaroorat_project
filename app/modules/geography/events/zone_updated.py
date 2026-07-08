"""ZoneUpdated — domain event published by geography-service.

Published by: geography  |  Consumed by: pricing, admin-gateway
Purpose: Invalidate zone-dependent config caches on a boundary/version change (BR-75).

Payload contract + outbox mechanics: docs/04_Architecture/EventArchitecture.md.
Scaffold only — NO logic yet (docs/specs/BUILD-ROADMAP.md).
"""
