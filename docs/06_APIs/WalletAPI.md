# Wallet API

> Status: Reviewed — 2026-07-02

Covers commission ledger, cash receivables, and payout runs from `payments-service` — the internal financial "wallet" mechanics behind [PaymentAPI.md](PaymentAPI.md) and [01_Business/CommissionModel.md](../01_Business/CommissionModel.md). Named "Wallet" for consistency with the standard docs structure, though V1 explicitly does not include a rider-facing prepaid wallet (see [00_Project_Overview/ProjectScope.md](../00_Project_Overview/ProjectScope.md) non-goals) — these endpoints are driver-earnings and admin/finance-facing only.

## GET /wallet/drivers/{driver_id}/ledger

Full commission ledger for a driver (append-only, see [05_Database/AuditTables.md](../05_Database/AuditTables.md)).

**Response `200`**
```json
{
  "entries": [
    {
      "ride_id": "uuid",
      "fare_amount": 180.00,
      "commission_rate": 0.20,
      "commission_amount": 36.00,
      "entry_type": "commission",
      "created_at": "..."
    }
  ]
}
```

## GET /wallet/drivers/{driver_id}/receivables

Outstanding cash-commission receivables (BR-7, BR-8).

**Response `200`**
```json
{
  "outstanding_total": 320.00,
  "receivables": [
    { "ride_id": "uuid", "amount_owed": 36.00, "status": "outstanding", "created_at": "..." }
  ]
}
```

## POST /wallet/payouts/run *(admin-gateway only)*

Trigger a payout run for a driver or batch of drivers (FR-24).

**Request**
```json
{ "driver_ids": ["uuid"], "period_start": "2026-06-25", "period_end": "2026-07-02" }
```

**Response `200`**
```json
{
  "payout_runs": [
    {
      "driver_id": "uuid",
      "gross_earnings": 8400.00,
      "receivable_deducted": 320.00,
      "net_payout": 6080.00,
      "status": "processed"
    }
  ],
  "flagged_for_review": []
}
```

**Errors:** ZRT-3001 (a driver's receivable exceeds their earned balance — that driver is placed in `flagged_for_review` rather than failing the whole batch, per ES-11)

## GET /wallet/reconciliation-report *(admin-gateway, Finance role only)*

Reconciliation export for Finance (BusinessWorkflow.md Section 9).

**Query params:** `period_start`, `period_end`, `zone_id` (optional)

**Response `200`**
```json
{
  "total_gbv": 450000.00,
  "total_commission": 90000.00,
  "total_union_share": 22500.00,
  "total_payouts_processed": 337500.00,
  "outstanding_receivables": 4200.00
}
```

Feeds the KPIs in [01_Business/BRD.md](../01_Business/BRD.md) Section 14.

## Ledger Immutability

Per [05_Database/AuditTables.md](../05_Database/AuditTables.md), `commission_ledger_entries` is append-only — there is no `PATCH`/`PUT` endpoint for ledger entries in this API by design. Corrections happen via a new entry with `entry_type: "adjustment"`, created through the dispute-resolution flow (see [02_Product/AdminJourney.md](../02_Product/AdminJourney.md)), not direct ledger editing.
