"""UnionAgreementSigned — domain event published by partner-service.

Published by: partner  |  Consumed by: pricing, admin-gateway
Purpose: Unlock fare-floor configuration for the union's zone(s).

Payload contract + outbox mechanics: docs/04_Architecture/EventArchitecture.md.
Scaffold only — NO logic yet (docs/specs/BUILD-ROADMAP.md).
"""
