# Customer Journey

> Status: Reviewed — 2026-07-02

Two distinct rider journeys share the same app: **Local Rider** (Srinagar daily commute) and **Tourist Rider** (single ride or tourist-corridor booking). Both are documented here since they share most of the flow, with call-outs where they diverge.

## Journey A: Local Rider (Srinagar)

```
Open App
  ↓
Login (phone OTP)
  ↓
Set Pickup & Drop-off
  ↓
Select Ride Type (Auto-rickshaw / Sedan / SUV)
  ↓
View Upfront Fare Estimate  ← BR-1: must always show before confirm
  ↓
Confirm Booking
  ↓
Matched with Driver (target: <3 min, see Goals.md)
  ↓
Track Driver Approaching
  ↓
Ride Starts
  ↓
Track Ride (live location)
  ↓
Ride Completes
  ↓
Payment (Cash confirmation or UPI)
  ↓
Rate Driver & Trip
```

**Key moments that matter:** Fare shown before confirm (trust), match time under 3 minutes (retention vs. informal alternatives — see [Vision.md](../00_Project_Overview/Vision.md)), SOS accessible throughout the ride.

## Journey B: Tourist Rider (Tourist Corridor)

```
Open App
  ↓
Login (phone OTP)
  ↓
Select Tourist Route (e.g., Srinagar → Gulmarg)  ← differs from Journey A
  ↓
View Fixed Fare (flat rate, not distance-calculated)
  ↓
Select Ride Type (Sedan / SUV typical for hill routes)
  ↓
Confirm Booking
  ↓
Matched with Driver (may take longer given lower hill-station driver density)
  ↓
Track Driver Approaching  ← must tolerate 2G/3G, retry on drop (Goals.md)
  ↓
Ride Starts — Live Trip Sharing enabled by default/prompted  ← tourist safety emphasis
  ↓
Ride Progresses (possible connectivity gaps — app must recover gracefully)
  ↓
Ride Completes
  ↓
Payment (Cash confirmation or UPI)
  ↓
Rate Driver & Trip
```

**Key moments that matter:** Fixed fare eliminates the bargaining tourists currently face (see [01_Business/CompetitorResearch.md](../01_Business/CompetitorResearch.md)); connectivity resilience is not optional here; SOS and trip-sharing carry more weight given remote routes and unfamiliar territory.

## Cross-Cutting Moments

- **Cancellation:** Available before and shortly after driver assignment. The policy is defined in [01_Business/BusinessRules.md](../01_Business/BusinessRules.md) Cancellation Rules (BR-83–BR-89): fee-free within the grace window (BR-17), fee-liable per an admin-configured schedule after it, and driver-initiated cancellations never charge the rider (BR-84). Only the exact fee *amounts* remain admin-configured; recorded in `ride_service.ride_cancellations`.
- **SOS:** Accessible from the active-trip screen at all times (BR-13) — queues if offline, sends on reconnect.
- **Trip history:** Both journeys log to the same trip history, with tourist-corridor rides flagged distinctly for analytics (see [01_Business/RevenueModel.md](../01_Business/RevenueModel.md) seasonality tracking).

## Edge Cases

Full detail in [03_Requirements/ErrorScenarios.md](../03_Requirements/ErrorScenarios.md); flagged here as journey-relevant:

- No driver available within match-time target (Srinagar) or at all (remote tourist corridor with low driver density)
- Connectivity drop mid-booking or mid-trip
- Rider cancels after driver has already started approaching
- Fare dispute after trip completion
