# Payment API

> Status: Reviewed — 2026-07-02

Covers payment capture from `payments-service` per [04_Architecture/LLD.md](../04_Architecture/LLD.md). Commission/ledger/payout internals are covered in [WalletAPI.md](WalletAPI.md); this document covers the rider-facing and trip-completion payment flow.

## POST /payments/{ride_id}/upi/initiate

Initiate a UPI payment for a completed ride (FR-21).

**Response `200`**
```json
{ "payment_id": "uuid", "upi_intent_url": "upi://pay?...", "status": "pending" }
```

## POST /payments/{ride_id}/upi/confirm

Confirm UPI payment status (typically called after gateway webhook, exposed for client polling fallback under poor connectivity).

**Response `200`**
```json
{ "payment_id": "uuid", "status": "captured" }
```

**Errors:** ZRT-3002 (gateway timeout/failure — client should fall back to cash confirmation flow, ES-9)

## POST /payments/{ride_id}/cash/confirm

Confirm cash payment was collected (FR-20, BR-6). Callable by driver or rider.

**Response `200`**
```json
{ "payment_id": "uuid", "status": "cash_confirmed" }
```

*Note: this triggers commission calculation identically to a UPI payment (BR-7) — see [WalletAPI.md](WalletAPI.md) commission endpoints.*

## GET /payments/{ride_id}

**Response `200`**
```json
{ "payment_id": "uuid", "ride_id": "uuid", "method": "upi", "amount": 180.00, "status": "captured" }
```

## Webhook: POST /payments/webhooks/upi-gateway *(internal, gateway-authenticated)*

Receives asynchronous payment status updates from the UPI payment gateway. Not called by client apps directly — documented here for completeness of the payment flow.

**Request** *(gateway-defined shape, normalized internally)*
```json
{ "gateway_reference": "...", "status": "success", "amount": 180.00 }
```

**Response `200`**

## Payment Method Fallback Behavior

Per ES-9: if `upi/initiate` or `upi/confirm` fails or times out, the client must present the cash confirmation flow rather than blocking trip completion — a failed digital payment must never prevent a rider from completing and closing out a trip.

## Commission Note

Commission is calculated on every payment regardless of method (BR-7) — this happens server-side, asynchronously, triggered by the underlying `RideCompleted`/`PaymentCaptured` events (see [04_Architecture/EventArchitecture.md](../04_Architecture/EventArchitecture.md)), not as part of this API's synchronous response. See [WalletAPI.md](WalletAPI.md) for commission/ledger endpoints.
