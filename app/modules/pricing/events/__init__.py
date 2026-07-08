"""pricing · events — domain event payloads + publishers/consumers (transactional outbox).

pricing publishes no async event — FareCalculated is a synchronous response, not a bus event (EventArchitecture.md).
Scaffold only — see docs/04_Architecture/EventArchitecture.md.
"""
