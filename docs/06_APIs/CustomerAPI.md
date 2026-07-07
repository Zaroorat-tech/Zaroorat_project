# Customer API

> Status: Reviewed — 2026-07-02

Rider-facing endpoints not already covered by [RideAPI.md](RideAPI.md) (booking/tracking), [PaymentAPI.md](PaymentAPI.md) (payment), or [Authentication.md](Authentication.md) (login). Covers profile, trip history, ratings, and safety features from the customer app's perspective — see [02_Product/CustomerJourney.md](../02_Product/CustomerJourney.md).

## GET /customer/profile

**Response `200`**
```json
{ "id": "uuid", "phone_number": "+91XXXXXXXXXX", "name": null, "created_at": "..." }
```

## PATCH /customer/profile

Update rider's display name.

**Request**
```json
{ "name": "Aisha" }
```

**Response `200`**

> *Emergency contacts moved to their own sub-resource below (revised 2026-07-04): BR-97 fans SOS out to multiple configured contacts and the `identity_service.emergency_contacts` table is one-to-many, so a single `emergency_contact` string on the profile could not represent it.*

## GET /customer/emergency-contacts

List the rider's configured emergency contacts (SOS fan-out targets, BR-97; trip-share recipients, FR-33).

**Response `200`**
```json
{ "contacts": [ { "id": "uuid", "name": "Brother", "phone_number": "+91XXXXXXXXXX", "relationship": "family" } ] }
```

## POST /customer/emergency-contacts

Add an emergency contact.

**Request**
```json
{ "name": "Brother", "phone_number": "+91XXXXXXXXXX", "relationship": "family" }
```

**Response `201`**
```json
{ "id": "uuid" }
```

## DELETE /customer/emergency-contacts/{contact_id}

Remove an emergency contact. **Response `204`**

## GET /customer/trips

Trip history (paginated).

**Response `200`**
```json
{
  "trips": [
    { "ride_id": "uuid", "status": "completed", "fare": { "amount": 180.00 }, "completed_at": "..." }
  ],
  "next_cursor": null
}
```

## POST /customer/trips/{ride_id}/rating

Rate a completed trip (FR-34).

**Request**
```json
{ "score": 5, "comment": "Great driver, on time." }
```

**Response `201`**

**Errors:** ZRT-2002 (ride not in completed state)

## POST /customer/trips/{ride_id}/share

Enable live trip sharing (FR-33, safety-service under the hood — see [04_Architecture/LLD.md](../04_Architecture/LLD.md)).

**Request**
```json
{ "recipient_contact": "+91XXXXXXXXXX" }
```

**Response `201`**
```json
{ "share_token": "...", "share_url": "https://zaroorat.app/track/...", "expires_at": "..." }
```

## POST /customer/trips/{ride_id}/sos

Trigger SOS during an active trip (FR-31, BR-13). Must be callable even with a client-generated timestamp for delayed/offline delivery (FR-32).

**Request**
```json
{ "client_triggered_at": "2026-07-02T14:32:00Z" }
```

**Response `202`**
```json
{ "sos_event_id": "uuid", "status": "received" }
```

*Note: 202 Accepted, not 200 — see [ErrorCodes.md](ErrorCodes.md) ZRT-6001. The client must treat this as "queued/received," and continue attempting delivery locally if the request itself fails to send.*

## Client Implementation Note

Every endpoint in this document must be built to queue-and-retry on the client when offline, per [04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md) ADR-004 — the SOS endpoint above is the highest-priority case, but trip rating and profile updates should degrade the same way rather than silently failing.
