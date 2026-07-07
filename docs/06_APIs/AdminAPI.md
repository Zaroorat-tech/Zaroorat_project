# Admin API

> Status: Reviewed — 2026-07-02

Covers `admin-gateway` per [04_Architecture/LLD.md](../04_Architecture/LLD.md) — the aggregated, RBAC-enforced API behind the React Admin console (see [02_Product/AdminJourney.md](../02_Product/AdminJourney.md)). All endpoints require an admin session (see [Authentication.md](Authentication.md)) and are further gated by role per [07_Security/RBAC.md](../07_Security/RBAC.md).

## Driver Verification

### GET /admin/drivers/verification-queue

**Response `200`**
```json
{ "drivers": [ { "driver_id": "uuid", "submitted_at": "...", "documents": [...] } ] }
```

### PATCH /admin/drivers/{driver_id}/verification

Proxies to driver-service — see [DriverAPI.md](DriverAPI.md) `PATCH /drivers/{driver_id}/verification`.

## Live Ride Monitoring

### GET /admin/rides/live

**Query params:** `zone_id`, `status`

**Response `200`**
```json
{ "rides": [ { "ride_id": "uuid", "status": "started", "zone_id": "uuid", "driver_location": {...} } ] }
```

### GET /admin/rides/{ride_id}/audit-trail

Full reconstructed audit trail (BR-14) — see [05_Database/AuditTables.md](../05_Database/AuditTables.md) "What Audit Trail Must Support".

**Response `200`**
```json
{
  "ride_id": "uuid",
  "state_transitions": [...],
  "fare": {...},
  "payment": {...},
  "commission": {...},
  "sos_events": [],
  "ratings": [...]
}
```

## Dispute Handling

### GET /admin/disputes

**Response `200`**
```json
{ "disputes": [ { "id": "uuid", "ride_id": "uuid", "raised_by": "rider", "status": "open" } ] }
```

### POST /admin/disputes/{dispute_id}/resolve

**Request**
```json
{ "resolution": "fare_adjustment", "adjustment_amount": -50.00, "notes": "..." }
```

**Response `200`**

## Zone & Pricing Configuration

### GET /admin/zones/{zone_id}/config

Proxies pricing-service — see [04_Architecture/LLD.md](../04_Architecture/LLD.md) pricing-service.

### PUT /admin/zones/{zone_id}/config

**Request**
```json
{
  "ride_type": "sedan",
  "base_fare": 30.00,
  "distance_rate": 12.00,
  "time_rate": 1.50,
  "seasonal_adjustment_max_pct": 15,
  "weekend_adjustment_max_pct": 10
}
```

**Response `200`**

### PUT /admin/zones/{zone_id}/fare-floor

**Request**
```json
{ "ride_type": "sedan", "fare_floor": 150.00 }
```

**Response `200`**

**Errors:** ZRT-5001 (no signed/pilot union agreement on file — BR-9, AC-12)

### PUT /admin/zones/{zone_id}/fixed-fare-routes

Configure tourist-corridor fixed fares (BR-5, Phase 2/3).

**Request**
```json
{ "origin_label": "Srinagar", "destination_label": "Gulmarg", "fares": { "sedan": 2200, "suv": 2800 } }
```

**Response `201`**

## Union & Partner Management

### POST /admin/unions

**Request**
```json
{ "name": "Srinagar City Taxi Union", "territory_zone_id": "uuid", "contact_info": {...} }
```

**Response `201`**

### POST /admin/unions/{union_id}/agreements

**Request**
```json
{
  "status": "pilot",
  "commission_rate": 0.22,
  "fare_floor_authorized": true,
  "fare_floor_amount": 150.00
}
```

**Response `201`**

*This is the endpoint that ultimately unlocks `PUT /admin/zones/{zone_id}/fare-floor` above — see [04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md) ADR-006.*

### GET /admin/unions/{union_id}/drivers

**Response `200`**
```json
{ "drivers": [ { "driver_id": "uuid", "attributed_at": "..." } ] }
```

## Payouts & Reconciliation

Proxies [WalletAPI.md](WalletAPI.md) `POST /wallet/payouts/run` and `GET /wallet/reconciliation-report`, RBAC-gated to the Finance admin role.

## Analytics

### GET /admin/analytics/kpis

**Query params:** `period_start`, `period_end`, `zone_id` (optional, segments Srinagar-local vs. tourist-corridor per [01_Business/RevenueModel.md](../01_Business/RevenueModel.md))

**Response `200`**
```json
{
  "gbv": 450000.00,
  "net_revenue": 90000.00,
  "active_drivers": 512,
  "active_riders": 3400,
  "avg_match_time_seconds": 142,
  "ride_completion_rate": 0.96
}
```

## RBAC Enforcement Note

Every endpoint above maps to a specific admin sub-role in [07_Security/RBAC.md](../07_Security/RBAC.md) (e.g., Verification Reviewer, Pricing Admin, Finance, Super Admin) — admin-gateway rejects with `403` (ZRT-9003) if the authenticated admin's role doesn't include the required permission, before proxying to the owning service.
