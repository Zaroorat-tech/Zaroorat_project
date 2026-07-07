# Acceptance Criteria

> Status: Reviewed — 2026-07-02

Given/When/Then criteria for the highest-risk or most business-critical requirements. Not every FR needs a formal AC here — this document covers the ones where ambiguity would be costly (pricing, safety, commission). IDs (AC-x) map to the [FunctionalRequirements.md](FunctionalRequirements.md) (FR) or [UseCases.md](UseCases.md) (UC) they verify.

## Booking & Pricing

**AC-1** *(verifies FR-6, BR-1)*
- Given a rider has set pickup and drop-off and selected a ride type
- When the booking screen loads
- Then an upfront fare estimate must be displayed, and the "Confirm Booking" action must be disabled until it is.

**AC-2** *(verifies FR-17, BR-2)*
- Given a zone has a configured fare floor of ₹X
- When the pricing engine calculates a fare that would be below ₹X
- Then the system must return ₹X as the fare, never a lower calculated value.

**AC-3** *(verifies FR-19, BR-3)*
- Given a rider has confirmed a booking at a displayed fare
- When any system-side factor changes after confirmation (traffic, driver detour, demand)
- Then the fare must not change; only an explicit rider-initiated route change may trigger a new, separately disclosed fare.

**AC-4** *(verifies FR-18, BR-4)*
- Given a seasonal or weekend adjustment is active
- When the pricing engine applies it
- Then the resulting fare must not exceed the admin-configured maximum bound for that adjustment.

## Dispatch & Matching

**AC-5** *(verifies FR-9, NFR-3)*
- Given a ride is confirmed in the Srinagar core zone with drivers online
- When matching runs
- Then a driver must be matched within 3 minutes in the 95th percentile case, measured over a rolling weekly sample.

**AC-6** *(verifies FR-12)*
- Given no driver accepts within the configured retry period
- When the retry period expires
- Then the rider must see an explicit "no driver available" state with a retry option — never an indefinite loading spinner.

## Safety

**AC-7** *(verifies FR-31, BR-13)*
- Given a trip is in "Started" state
- When the rider or driver views the active-trip screen
- Then the SOS control must be visible and tappable, regardless of network state.

**AC-8** *(verifies FR-32, NFR-7)*
- Given SOS is triggered while the device has no connectivity
- When connectivity is restored
- Then the queued SOS alert must transmit automatically within the reconnection window, without requiring the user to retrigger it, and Ops acknowledgment must occur within 60 seconds of receipt.

## Payments & Commission

**AC-9** *(verifies FR-22, BR-7)*
- Given a trip is completed and paid in cash
- When the trip is marked complete
- Then Zaroorat's commission must be calculated and recorded as a receivable against the driver, identically to how it would be recorded for a UPI-paid trip.

**AC-10** *(verifies FR-23, BR-8)*
- Given a driver has an outstanding cash-commission receivable
- When the next payout cycle runs
- Then the receivable must be deducted from the driver's payout before disbursement, and the deduction must be visible in the driver's earnings dashboard.

## Driver Verification

**AC-11** *(verifies FR-26, BR-11)*
- Given a driver's verification status is "Pending" or "Rejected"
- When the driver attempts to toggle "Available/Online"
- Then the system must block the action and explain why.

**AC-12** *(verifies FR-30, BR-9)*
- Given a zone has no signed or pilot union agreement on file
- When an admin attempts to configure a fare floor for that zone
- Then the system must block the action and require a recorded agreement first.

## Connectivity Resilience

**AC-13** *(verifies FR-39, NFR-6)*
- Given a rider is mid-booking and the connection drops
- When connectivity is restored within a reasonable window (e.g., 60 seconds)
- Then the booking flow must resume from the last confirmed step, without data loss or requiring the rider to re-enter information already provided.

**AC-14** *(verifies NFR-17)*
- Given a device is on a constrained 2G/3G connection during an active trip
- When bandwidth is limited
- Then fare display, driver location, and SOS must remain functional, even if non-critical content (e.g., promotional banners) fails to load.

## Traceability Note

Each AC in this document should have a corresponding automated or manual test case tracked in [11_Testing](../11_Testing/) before the related FR can move to "Reviewed" status.
