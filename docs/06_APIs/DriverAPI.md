# Driver API

> Status: Reviewed — 2026-07-02

Covers `driver-service` per [04_Architecture/LLD.md](../04_Architecture/LLD.md). Ride-specific driver actions (accept/reject/status) live in [RideAPI.md](RideAPI.md); this document covers registration, verification, availability, and earnings — see [02_Product/DriverJourney.md](../02_Product/DriverJourney.md).

## POST /drivers/register

**Request**
```json
{ "phone_number": "+91XXXXXXXXXX", "ride_type": "sedan", "referring_union_id": null }
```

**Response `201`**
```json
{ "driver_id": "uuid", "status": "pending" }
```

## POST /drivers/{driver_id}/documents

Submit verification documents (FR-25).

**Request** *(multipart/form-data)*
```
document_type: license | vehicle_registration | photo | background_check
file: <binary>
```

**Response `201`**
```json
{ "document_id": "uuid", "review_status": "pending" }
```

## GET /drivers/{driver_id}/verification

Check verification status (FR-26 gate check, used by driver app to show progress). `expiry_date` is present for `vehicle_registration` and `insurance` document types (BR-67, BR-68) — a scheduled job forces the driver offline if either lapses without a renewed document.

**Response `200`**
```json
{
  "status": "pending",
  "documents": [
    { "document_type": "license", "review_status": "pending", "expiry_date": null },
    { "document_type": "insurance", "review_status": "verified", "expiry_date": "2027-01-15" }
  ]
}
```

## PATCH /drivers/{driver_id}/verification *(admin-only, proxied via admin-gateway)*

Approve/reject a driver (FR-27, BR-11).

**Request**
```json
{ "decision": "approve" }
```
or
```json
{ "decision": "reject", "reason": "License image unreadable" }
```

**Response `200`**

**Errors:** ZRT-4002 (rejection recorded, driver notified per UC-3 alternate flow)

## PATCH /drivers/{driver_id}/availability

Toggle online/offline (FR-9 eligibility for dispatch).

**Request**
```json
{ "is_available": true }
```

**Response `200`**

**Errors:** ZRT-4001 (driver not active — BR-11, cannot go online until verified)

## GET /drivers/{driver_id}/earnings

Earnings dashboard (FR-22, US-10).

**Response `200`**
```json
{
  "period": "2026-06-25/2026-07-02",
  "gross_earnings": 8400.00,
  "commission_deducted": 1680.00,
  "cash_receivable_outstanding": 320.00,
  "net_payout": 6400.00,
  "trips": [
    { "ride_id": "uuid", "fare": 180.00, "commission": 36.00, "payment_method": "cash" }
  ]
}
```

## GET /drivers/{driver_id}/payouts

Payout history (FR-24).

**Response `200`**
```json
{
  "payouts": [
    { "payout_run_id": "uuid", "period_start": "...", "period_end": "...", "net_payout": 6400.00, "status": "processed" }
  ]
}
```

## POST /drivers/{driver_id}/trips/{ride_id}/payment-method

Driver confirms whether a completed ride was paid by cash or UPI (BR-7, feeds [PaymentAPI.md](PaymentAPI.md)).

**Request**
```json
{ "method": "cash" }
```

**Response `200`**

## POST /drivers/{driver_id}/location *(served by location-service)*

Report driver GPS position while online (BR-64, default every 2–5s). This is the **highest-frequency call in the platform** — see [04_Architecture/CapacityModel.md](../04_Architecture/CapacityModel.md); it is served by location-service ([04_Architecture/LLD.md](../04_Architecture/LLD.md)), not driver-service, and grouped here only because it is a driver-app call. Accepts a small batch to tolerate reconnection after a signal drop (NFR-6/NFR-17).

**Request**
```json
{ "points": [ { "lat": 34.081, "lng": 74.800, "recorded_at": "...", "accuracy_m": 8 } ] }
```

**Response `202`** *(accepted; fire-and-forget — the client does not block the trip flow on this)*

**Notes:** ignored (not an error) if the driver is not `online`; ambient pings are not retained as history (only last-known), per [07_Security/DataGovernance.md](../07_Security/DataGovernance.md) §7. A lapse in pings auto-marks the driver offline (BR-65).

## POST /drivers/{driver_id}/sos

Driver-side SOS (FR-31), same contract as [CustomerAPI.md](CustomerAPI.md) `/customer/trips/{ride_id}/sos`.
