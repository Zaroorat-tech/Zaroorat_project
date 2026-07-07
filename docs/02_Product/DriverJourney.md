# Driver Journey

> Status: Reviewed — 2026-07-02

Covers both **Independent Driver** and **Union-Affiliated Driver** onboarding/operation — they share the same app flow with differences noted where the union relationship matters (see [01_Business/BusinessWorkflow.md](../01_Business/BusinessWorkflow.md) Section 2 for the operational process behind this).

## Onboarding Journey

```
Download App / Referred by Union
  ↓
Register (phone OTP)
  ↓
Submit Documents (license, vehicle registration, photo)
  ↓
[If union-referred] System links driver to union profile  ← BR-12 attribution
  ↓
Admin Verification Review  (see AdminJourney.md)
  ↓
Verification Approved  ← BR-11 gate: cannot go online before this
  ↓
Orientation / First-Ride Guidance
  ↓
Driver Goes Online
  ↓
First Completed Ride  ← target: <48h from registration (Goals.md)
```

## Daily Operating Journey

```
Open App
  ↓
Toggle Available (Online)
  ↓
Receive Ride Request
  ↓
Accept / Reject (within response-time target, see FunctionalRequirements.md)  ← driver_assigned → driver_accepted
  ↓
Navigate to Pickup (external maps handoff)  ← driver_arriving
  ↓
Mark "Arrived"  ← driver_arrived
  ↓
Mark "Trip Started"  ← started → in_progress
  ↓
Navigate to Drop-off
  ↓
Mark "Trip Completed"  ← completed
  ↓
Confirm Payment Method (Cash collected / UPI received)  ← payment_completed → closed; feeds commission reconciliation, BR-7
  ↓
Rate Rider
  ↓
Toggle Available Again / Go Offline
```

Ride states above follow the BR-56 lifecycle in [01_Business/BusinessRules.md](../01_Business/BusinessRules.md); no state may be skipped (BR-57).

## Earnings & Payout Journey

```
View Earnings Dashboard (per-trip and cumulative)
  ↓
[If union-affiliated] Earnings reflect union-agreed commission split (CommissionModel.md)
  ↓
Payout Cycle Runs (cadence per BusinessWorkflow.md Section 9)
  ↓
[If cash-heavy period] Cash-commission receivable reconciled against payout (BR-8)
  ↓
Driver Receives Payout
  ↓
View Payout History
```

## Safety Journey

```
Active Trip in Progress
  ↓
Driver-side SOS accessible at all times  ← mirrors rider SOS, BR-13
  ↓
[If triggered] Alert sent to Zaroorat Ops (queued if offline, sent on reconnect)
```

## Key Moments That Matter

- **Verification speed** directly determines whether a driver reaches their first ride within 48 hours — slow admin review is a direct hit to a core Product Goal (see [Goals.md](../00_Project_Overview/Goals.md)).
- **Commission transparency**: a driver must be able to see exactly what they earned and what was taken, in terms simple enough to explain in one onboarding conversation (see [01_Business/CommissionModel.md](../01_Business/CommissionModel.md) guardrails).
- **Union attribution correctness**: incorrect union linkage breaks payout routing and commission-split accuracy — this must be verified during onboarding, not discovered at first payout.

## Edge Cases

Full detail in [03_Requirements/ErrorScenarios.md](../03_Requirements/ErrorScenarios.md); flagged here as journey-relevant:

- Driver document rejected — resubmission flow
- Driver disputes a rider's fare/rating
- Driver's union affiliation changes or is removed
- Driver goes offline mid-trip due to connectivity loss in a hill-station route
