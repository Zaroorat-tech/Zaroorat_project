# Notification API

> Status: Reviewed — 2026-07-02

Covers `notification-service` per [04_Architecture/LLD.md](../04_Architecture/LLD.md). This service is primarily an internal event consumer (see [04_Architecture/EventArchitecture.md](../04_Architecture/EventArchitecture.md)) with no public write API — client apps register device tokens and read delivery-relevant preferences, but do not trigger notifications directly.

## POST /notifications/devices/register

Register a push notification device token.

**Request**
```json
{ "device_token": "...", "platform": "android", "user_id": "uuid" }
```

**Response `201`**

## GET /notifications/preferences

**Response `200`**
```json
{ "push_enabled": true, "sms_fallback_enabled": true }
```

*SMS fallback cannot be fully disabled for safety-critical notifications (SOS acknowledgment, ride status in low-connectivity zones) — see NFR-18. `sms_fallback_enabled` controls only non-critical SMS (e.g., promotional), not safety/operational SMS.*

## PATCH /notifications/preferences

**Request**
```json
{ "sms_fallback_enabled": false }
```

**Response `200`**

## Internal: Event-Driven Delivery (Not a Public Endpoint)

notification-service consumes domain events and delivers via push-first, SMS-fallback logic (see [04_Architecture/LLD.md](../04_Architecture/LLD.md)):

| Event Consumed | Notification Sent |
|---|---|
| `DriverAccepted` *(formerly `RideMatched`)* | "Driver assigned, arriving in X minutes" |
| `DriverArrived` | "Your driver has arrived" |
| `RideStarted` | "Your trip has started" |
| `RideCompleted` | Trip receipt |
| `RideCancelled` | Cancellation notice to affected party |
| `PaymentFailed` | Immediate push with failure reason and next steps (BR-96) |
| `DriverVerified` | "You're verified — you can go online" |
| `PayoutProcessed` | Payout confirmation |
| `SOSTriggered` | Immediate alert to Ops (not the rider/driver themselves — internal escalation) |

## Delivery Status (Admin/Debugging)

## GET /notifications/{notification_request_id}/delivery-attempts *(admin-gateway only)*

Useful for diagnosing hill-station delivery issues (NFR-18).

**Response `200`**
```json
{
  "attempts": [
    { "channel": "push", "status": "failed", "attempted_at": "..." },
    { "channel": "sms", "status": "delivered", "attempted_at": "..." }
  ]
}
```

## Design Note

This service intentionally has almost no public write surface — per [04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md) ADR-002, keeping notification triggering fully event-driven ensures a notification-service outage can never block a core booking or safety flow in another service.
