# Functional Requirements

> Status: Reviewed — 2026-07-02

Numbered (FR-x) for traceability from [UserStories.md](UserStories.md), [AcceptanceCriteria.md](AcceptanceCriteria.md), and eventually test cases in [11_Testing](../11_Testing/). Grouped by module per [02_Product/Modules.md](../02_Product/Modules.md). Scope matches [02_Product/MVP.md](../02_Product/MVP.md) unless marked "(Phase 2/3)".

## Identity & Auth

- **FR-1** — The system shall allow a rider or driver to register using phone number + OTP verification, with OTP expiry (BR-77) and a maximum verification-attempt limit (BR-78) enforced server-side.
- **FR-2** — The system shall issue a session token valid for a configurable duration, refreshable without re-entering OTP (see [07_Security/RefreshTokens.md](../07_Security/RefreshTokens.md)).
- **FR-3** — The system shall assign a role (Rider, Driver, Admin — with Admin sub-roles) to every authenticated identity, enforced via RBAC (see [07_Security/RBAC.md](../07_Security/RBAC.md)).

## Ride Booking

- **FR-4** — The customer app shall allow a rider to set a pickup location and a drop-off location before requesting a ride.
- **FR-5** — The customer app shall allow a rider to select a ride type (Auto-rickshaw, Sedan, SUV) before requesting a ride.
- **FR-6** — The system shall calculate and display an upfront fare estimate before the rider can confirm a booking (BR-1). Booking confirmation shall be disabled until a fare is displayed.
- **FR-7** — The customer app shall allow a rider to cancel a ride request before or shortly after driver assignment. Fees follow the cancellation schedule in BR-83–BR-89 (fee-free within the BR-17 grace window; fee-liable after; driver cancellations never charge the rider, BR-84). Every cancellation, regardless of initiator, is recorded with a reason code and any fee (BR-88; `ride_service.ride_cancellations`).
- **FR-8** *(Phase 2/3)* — The customer app shall allow a rider to select a predefined tourist-corridor route with a fixed fare instead of a calculated point-to-point fare (BR-5).

## Dispatch / Matching

- **FR-9** — The system shall match a confirmed ride request to an available, verified driver within the target match-time defined in [00_Project_Overview/Goals.md](../00_Project_Overview/Goals.md).
- **FR-10** — The system shall notify a matched driver of a ride request and require accept/reject within a configurable response window.
- **FR-11** — If a driver rejects or does not respond within the window, the system shall re-dispatch the request to the next available driver.
- **FR-12** — If no driver is available after a configurable retry period, the system shall notify the rider that no driver could be found and allow retry or cancellation.

## Trip Management

- **FR-13** — The driver app shall allow a driver to update trip status through the BR-56 lifecycle: Driver Assigned → Driver Accepted → Driver Arriving → Driver Arrived → Started → In Progress → Completed → Payment Completed → Closed, with no skipped transitions (BR-57).
- **FR-14** — The customer app shall display live driver location and ETA during the Driver Accepted, Driver Arriving, and Driver Arrived states, and live trip progress during the Started/In Progress states.
- **FR-15** — The system shall persist a full trip record (route, timestamps, fare, driver/rider IDs, payment method) for every trip (BR-14).

## Pricing Engine

- **FR-16** — The system shall calculate fare using base fare + distance rate + time rate, per ride type and zone (see [01_Business/PricingModel.md](../01_Business/PricingModel.md)).
- **FR-17** — The system shall enforce a configured zone fare floor where one exists, never returning a calculated fare below it (BR-2).
- **FR-18** — The system shall apply seasonal and weekend fare adjustments only within admin-configured bounds (BR-4) — no unbounded multiplier.
- **FR-19** — The system shall not permit fare changes after rider confirmation except for an explicitly disclosed rider-initiated route change (BR-3).

## Payments & Commission

- **FR-20** — The system shall support cash payment confirmation as a permanent payment method (BR-6).
- **FR-21** — The system shall support UPI payment.
- **FR-22** — The system shall calculate Zaroorat's commission on every completed trip regardless of payment method (BR-7).
- **FR-23** — The system shall track cash-collected commission as a receivable against the driver and reconcile it against the driver's payout balance (BR-8).
- **FR-24** — The system shall run a driver payout cycle on a configurable cadence, routing union-affiliated driver payouts per that union's agreement (see [01_Business/CommissionModel.md](../01_Business/CommissionModel.md)).

## Driver Verification

- **FR-25** — The driver app shall allow a driver to submit license, vehicle registration, and photo documents.
- **FR-26** — The system shall prevent a driver from going online/accepting rides until verification is approved (BR-11); an active driver is automatically forced offline if their vehicle registration or insurance document expires (BR-67, BR-68).
- **FR-27** — The admin console shall provide a verification queue with approve/reject actions and rejection reason capture.

## Union & Partner Management

- **FR-28** — The admin console shall allow creation of a union/partner profile with territory, contact, and commission-split terms.
- **FR-29** — The system shall attribute each driver to a union (or mark them independent) and reflect this in payout routing (BR-12).
- **FR-30** — The system shall prevent a zone fare floor from being configured unless a signed or pilot union agreement is on file for that zone (BR-9).

## Trust & Safety

- **FR-31** — The customer and driver apps shall each provide an SOS control accessible at all times during an active trip (BR-13).
- **FR-32** — If SOS is triggered while offline, the system shall queue the alert and send it immediately upon reconnection.
- **FR-33** — The customer app shall allow a rider to share live trip location and driver details with a chosen contact.
- **FR-34** — The system shall allow riders and drivers to rate each other after trip completion.

## Admin & Operations

- **FR-35** — The admin console shall provide a live map view of active trips, filterable by zone and status.
- **FR-36** — The admin console shall provide a dispute queue with access to the full trip audit trail (BR-14).
- **FR-37** — The admin console shall enforce role-based access control on all administrative actions (see [07_Security/RBAC.md](../07_Security/RBAC.md)).
- **FR-38** — The admin console shall provide basic analytics: GBV, net revenue, active drivers/riders, match time, ride completion rate, segmented by zone.

## Connectivity Resilience

- **FR-39** — The booking flow (request → confirm → track) shall retry automatically on network failure and recover state without requiring the rider to restart the flow.
- **FR-40** — The system shall degrade gracefully under 2G/3G conditions, prioritizing critical data (fare, driver location, SOS) over non-critical data (e.g., promotional content) when bandwidth is constrained.

## Traceability

Each FR should map to at least one entry in [UserStories.md](UserStories.md) or [UseCases.md](UseCases.md) and one in [AcceptanceCriteria.md](AcceptanceCriteria.md) before this document moves to "Reviewed" status.
