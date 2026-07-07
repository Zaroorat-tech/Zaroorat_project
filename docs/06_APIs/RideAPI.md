# Ride API

> Status: Reviewed — 2026-07-02

Covers `ride-service` per [04_Architecture/LLD.md](../04_Architecture/LLD.md). All endpoints require `Authorization: Bearer <token>` (see [Authentication.md](Authentication.md)).

## POST /rides/estimate

Get an upfront fare estimate before booking (BR-1, FR-6). Called by the Customer app before showing the confirm button.

**Request**
```json
{
  "pickup": { "lat": 34.083, "lng": 74.797 },
  "dropoff": { "lat": 34.052, "lng": 74.816 },
  "ride_type": "sedan"
}
```

**Response `200`**
```json
{
  "fare_estimate": { "amount": 180.00, "currency": "INR", "floor_applied": false },
  "zone_id": "uuid",
  "eta_minutes": 4
}
```

**Errors:** ZRT-1001 (calculation failure — booking must not proceed, ES-6)

## POST /rides

Confirm and create a ride (FR-4, FR-5). Requires `Idempotency-Key` header (NFR-6, FR-39).

**Request**
```json
{
  "pickup": { "lat": 34.083, "lng": 74.797 },
  "dropoff": { "lat": 34.052, "lng": 74.816 },
  "ride_type": "sedan",
  "fixed_fare_route_id": null
}
```

**Response `201`**
```json
{ "ride_id": "uuid", "status": "requested", "fare": { "amount": 180.00 } }
```

**Errors:** ZRT-1002 (fare-floor conflict), ZRT-2004 (duplicate idempotency key)

## GET /rides/{ride_id}

Returns current ride state (BR-56 lifecycle), driver info (once assigned), live location reference.

**Response `200`**
```json
{
  "ride_id": "uuid",
  "status": "driver_accepted",
  "driver": { "id": "uuid", "name": "...", "vehicle": "...", "rating": 4.8 },
  "eta_minutes": 3,
  "fare": { "amount": 180.00 }
}
```

## POST /rides/{ride_id}/cancel

Rider-initiated cancellation (FR-7). Always recorded with `cancellation_reason: "rider"` (BR-88) — driver-initiated, no-driver-found, timeout, and payment-failure cancellations are recorded through their respective flows with their own reason code, not this endpoint.

**Response `200`**
```json
{ "ride_id": "uuid", "status": "cancelled", "cancellation_reason": "rider" }
```

**Errors:** ZRT-2002 (invalid state transition — e.g., already completed)

## PATCH /rides/{ride_id}/status *(driver-only)*

Driver-side trip status updates (FR-13, BR-56): `driver_arriving`, `driver_arrived`, `started`, `in_progress`, `completed`.

**Request**
```json
{ "status": "driver_arrived" }
```

**Response `200`**
```json
{ "ride_id": "uuid", "status": "driver_arrived" }
```

**Errors:** ZRT-2002 (invalid transition, e.g., skipping a state — BR-57)

## POST /rides/{ride_id}/accept *(driver-only)*

Driver accepts a dispatched ride request (FR-10); transitions `driver_assigned` → `driver_accepted` (BR-56).

**Response `200`**
```json
{ "ride_id": "uuid", "status": "driver_accepted" }
```

**Errors:** ZRT-2001 (ride already assigned — race condition guard, ES-16)

## POST /rides/{ride_id}/reject *(driver-only)*

Triggers re-dispatch to next driver (FR-11).

**Response `204`**

## GET /rides/{ride_id}/tracking

Live location endpoint (FR-14). Streams via **SSE** with a **REST polling fallback** for low-bandwidth resilience (NFR-17) — transport decided in [04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md) ADR-009 *(updated 2026-07-05; WebSocket not adopted)*.

**Response `200`**
```json
{ "driver_location": { "lat": 34.080, "lng": 74.800 }, "updated_at": "..." }
```

## GET /routes/fixed-fare *(Phase 2/3)*

Lookup available fixed-fare tourist routes (BR-5, FR-8).

**Query params:** `zone_id`

**Response `200`**
```json
{
  "routes": [
    { "id": "uuid", "origin_label": "Srinagar", "destination_label": "Gulmarg", "fixed_fare": { "sedan": 2200, "suv": 2800 } }
  ]
}
```

## Idempotency

All state-mutating POST endpoints in this API require an `Idempotency-Key` header; the server must return the original response for a repeated key within a 24-hour window rather than creating a duplicate resource (supports FR-39/NFR-6, guards against ES-16-style race conditions from retried mobile requests).
