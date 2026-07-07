# Use Cases

> Status: Reviewed — 2026-07-02

Formal use cases for the platform's most complex or highest-risk flows — where [UserStories.md](UserStories.md) captures intent briefly, these spell out preconditions, main flow, and alternate/exception flows precisely enough to design and test against.

## UC-1: Book a Local Ride (Srinagar)

- **Actor:** Local Rider
- **Precondition:** Rider is registered and logged in; at least one driver is online in the zone.
- **Main Flow:**
  1. Rider sets pickup and drop-off locations.
  2. Rider selects ride type (Auto-rickshaw / Sedan / SUV).
  3. System calculates and displays upfront fare estimate (FR-6).
  4. Rider confirms booking.
  5. System matches rider to nearest available, verified driver (FR-9).
  6. Driver accepts (FR-10).
  7. Rider tracks driver approach (FR-14).
  8. Trip proceeds through Driver Arriving → Driver Arrived → Started → In Progress → Completed → Payment Completed (FR-13, BR-56).
  9. Rider confirms payment method and rates the trip.
- **Postcondition:** Trip recorded (FR-15); commission calculated (FR-22).
- **Alternate Flows:**
  - 5a. No driver available within match-time target → system notifies rider, offers retry (FR-12); ride cancelled with `cancellation_reason: no_driver_found` (BR-88).
  - 6a. Driver rejects/times out → system re-dispatches to next driver (FR-11).
  - 4a. Rider cancels before driver assignment → booking cancelled with `cancellation_reason: rider` (BR-88), no fare charged.

## UC-2: Book a Fixed-Fare Tourist Route

- **Actor:** Tourist Rider
- **Precondition:** Rider is logged in; tourist-corridor zone (e.g., Gulmarg) is live (Phase 3, see [02_Product/ReleasePlan.md](../02_Product/ReleasePlan.md)); fixed-fare route table is configured (FR-8, BR-5).
- **Main Flow:**
  1. Rider selects a predefined tourist route (e.g., Srinagar → Gulmarg).
  2. System displays the fixed fare (no distance/time calculation).
  3. Rider selects ride type and confirms booking.
  4. System matches to an available driver in the corridor.
  5. Rider enables live trip sharing with a contact (FR-33).
  6. Trip proceeds; app tolerates intermittent connectivity (FR-39, NFR-6).
  7. Trip completes; rider pays and rates.
- **Postcondition:** Trip recorded with tourist-corridor flag for analytics segmentation (see [01_Business/RevenueModel.md](../01_Business/RevenueModel.md)).
- **Exception Flow:**
  - 4a. No driver available in the corridor (lower hill-station driver density) → system communicates extended wait or unavailability rather than an indefinite spinner.
  - 6a. Connectivity lost mid-trip → app queues status updates and SOS if triggered, syncs on reconnect (FR-32).

## UC-3: Driver Onboarding & Verification

- **Actor:** Driver-Partner, Admin (Verification Reviewer)
- **Precondition:** Driver has registered with phone OTP.
- **Main Flow:**
  1. Driver submits license, vehicle registration, and photo (FR-25).
  2. [If union-referred] System links driver to union profile (FR-29, BR-12).
  3. Submission appears in Admin verification queue (FR-27).
  4. Admin reviews documents.
  5. Admin approves → driver account activated, can go online (FR-26).
  6. Driver completes orientation/first-ride guidance and goes online.
- **Postcondition:** Driver eligible to accept rides; onboarding-to-first-ride clock starts (target <48h, [Goals.md](../00_Project_Overview/Goals.md)).
- **Alternate Flow:**
  - 5a. Admin rejects with reason → driver notified, resubmits documents, returns to step 3.

## UC-4: Union Zone Fare-Floor Configuration

- **Actor:** Admin (Pricing), Business Development
- **Precondition:** A union agreement (pilot or formal) has been negotiated per [01_Business/BusinessWorkflow.md](../01_Business/BusinessWorkflow.md) Section 1.
- **Main Flow:**
  1. Business Development records the signed/pilot agreement, including fare-floor terms.
  2. Admin opens Zone & Pricing configuration for the relevant zone.
  3. System verifies a signed/pilot agreement exists for that zone before allowing fare-floor entry (FR-30, BR-9).
  4. Admin sets the fare floor value.
  5. System applies the floor to all future fare calculations in that zone (FR-17).
- **Exception Flow:**
  - 3a. No agreement on file → system blocks fare-floor configuration, directs admin to record the agreement first.

## UC-5: SOS During an Active Trip (Degraded Connectivity)

- **Actor:** Rider or Driver
- **Precondition:** Trip is in Started state; device has intermittent or no connectivity.
- **Main Flow:**
  1. User triggers SOS (FR-31).
  2. App attempts immediate transmission to Zaroorat Ops.
  3. [If offline] App queues the SOS alert locally (FR-32).
  4. On reconnection, queued alert transmits immediately.
  5. Ops receives alert with trip context (location, driver/rider ID, route) and acknowledges within target time (NFR-7).
- **Postcondition:** SOS event logged in trip audit trail (FR-15, BR-14) regardless of outcome.

## UC-6: Cash Ride Commission Reconciliation

- **Actor:** Driver, System (Payout job), Admin (Finance)
- **Precondition:** Driver has completed one or more cash-paid trips.
- **Main Flow:**
  1. Driver marks a completed trip as cash-paid (FR-20).
  2. System calculates commission owed on that trip and records it as a receivable against the driver (FR-23, BR-7/BR-8).
  3. At the next payout cycle, system nets the cash-commission receivable against the driver's digital payout balance (FR-24).
  4. Admin reviews the reconciliation report.
- **Exception Flow:**
  - 3a. Receivable exceeds digital payout balance → system flags the driver account for manual Finance review rather than allowing an unresolved negative balance to accumulate silently.
