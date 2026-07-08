"""PaymentFailed — domain event published by payments-service.

Published by: payments  |  Consumed by: notification, admin-gateway
Purpose: Immediate push notification with failure reason and next steps (BR-96).

Payload contract + outbox mechanics: docs/04_Architecture/EventArchitecture.md.
Scaffold only — NO logic yet (docs/specs/BUILD-ROADMAP.md).
"""
