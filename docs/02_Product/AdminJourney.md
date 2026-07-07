# Admin Journey

> Status: Reviewed — 2026-07-02

Covers Zaroorat Operations staff using the Admin console (React Admin). Role-based access applies throughout — see [07_Security/RBAC.md](../07_Security/RBAC.md) for exact permission boundaries per role (e.g., Ops agent vs. Pricing committee vs. Super admin).

## Driver Verification Journey

```
Login (RBAC-scoped admin account)
  ↓
Open Verification Queue
  ↓
Review Submitted Documents (license, vehicle registration, background check)
  ↓
[If union-referred] Confirm union attribution is correct (BR-12)
  ↓
Approve → Driver activated (BR-11 gate lifted)
   or
Reject → Driver notified, resubmission requested
```

Directly enables [DriverJourney.md](DriverJourney.md) onboarding; queue turnaround time is a direct input to the 48-hour onboarding target in [Goals.md](../00_Project_Overview/Goals.md).

## Live Ride Monitoring Journey

```
Open Live Map View
  ↓
View Active Trips (by zone, by status)
  ↓
[If anomaly: stalled trip, SOS triggered, prolonged no-match]
  ↓
Investigate Trip Detail (audit trail per BR-14)
  ↓
Intervene (contact driver/rider, escalate to Trust & Safety)
```

## Dispute Handling Journey

```
Open Dispute Queue (from rider/driver-raised complaint)
  ↓
Review Trip Audit Trail (route, timestamps, fare, BR-14)
  ↓
Determine Resolution (fare adjustment, refund, warning, account action)
  ↓
[If union-affiliated driver + fare/commission dispute] Loop in union per agreement terms
  ↓
Apply Resolution
  ↓
Log & Close
```

Mirrors [01_Business/BusinessWorkflow.md](../01_Business/BusinessWorkflow.md) Section 5.

## Pricing & Zone Configuration Journey

```
Open Zone & Pricing Config
  ↓
Select Zone (e.g., "Srinagar Core," "Gulmarg")
  ↓
Set Base Fare, Distance Rate, Time Rate per Ride Type
  ↓
[If union-controlled zone] Confirm signed/pilot agreement exists before setting fare floor (BR-9)
  ↓
[If tourist corridor] Configure Fixed-Fare Route Table
  ↓
Set Bounded Seasonal/Weekend Adjustment (BR-4)
  ↓
Publish Configuration
  ↓
Monitor Ride Volume & Driver Feedback (2-4 week review, per BusinessWorkflow.md Section 7)
```

## Union & Partner Management Journey

```
Open Union/Partner Profiles
  ↓
Create/Update Union Profile (contact, territory, agreement terms)
  ↓
Link Commission Split Terms (per CommissionModel.md)
  ↓
Link Zone(s) & Fare Floor(s) governed by this union
  ↓
Track Pilot vs. Formal Agreement Status
```

Feeds the KPI "number of active taxi union partnerships" in [01_Business/BRD.md](../01_Business/BRD.md) Section 14.

## Payout & Reconciliation Journey

```
Open Payout Dashboard
  ↓
Review Pending Payout Cycle
  ↓
[If cash-heavy driver] Review Cash-Commission Receivable Balance (BR-7, BR-8)
  ↓
Approve Payout Run
  ↓
Export Reconciliation Report (Finance)
```

## Analytics Journey

```
Open Analytics Dashboard
  ↓
View Core KPIs: GBV, net revenue, active drivers/riders, match time, ride completion rate
  ↓
Filter by Zone / Segment (Srinagar-local vs. tourist-corridor, per RevenueModel.md)
  ↓
Export or Share Report
```

## Key Moments That Matter

- Verification queue turnaround is a hard product-goal dependency, not just an ops nicety.
- Zone/pricing config changes are commercially sensitive (BR-9) — the UI should make the union-agreement precondition impossible to skip, not just document it.
- Every admin action affecting money (payouts, fare config, dispute resolution) must be logged (see [07_Security/AuditLogs.md](../07_Security/AuditLogs.md)).
