"""SOSTriggered — domain event published by safety-service.

Published by: safety  |  Consumed by: notification, admin-gateway
Purpose: Alert Ops immediately (NFR-7); surface on the live map. Highest-priority on the bus (ES-13).

Payload contract + outbox mechanics: docs/04_Architecture/EventArchitecture.md.
Scaffold only — NO logic yet (docs/specs/BUILD-ROADMAP.md).
"""
