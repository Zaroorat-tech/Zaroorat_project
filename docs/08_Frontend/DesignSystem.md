# Design System

> Status: Reviewed — 2026-07-02

Principles governing UI design across Customer app, Driver app, and Admin console, built on [Theme.md](Theme.md) tokens and realized in [Components.md](Components.md). This is a functional/behavioral design system doc — visual mockups belong in [diagrams/](../diagrams/) and Figma, not here.

## Design Principles

1. **Trust through clarity, not decoration.** Every screen involving money (fare display, payment confirmation) or safety (SOS, trip sharing) prioritizes unambiguous, high-contrast presentation over visual polish — directly serving the transparency commitment in [00_Project_Overview/Vision.md](../00_Project_Overview/Vision.md).
2. **Design for outdoor, one-handed, sometimes-distracted use.** Riders book rides standing outside, often in bright sunlight, sometimes while also managing luggage or children. Large tap targets, high contrast, minimal required typing.
3. **Design for low digital literacy without condescension.** Given [02_Product/DriverJourney.md](../02_Product/DriverJourney.md) assumes some drivers have limited app familiarity, flows favor recognition over recall (visible options, not hidden gestures) — but the visual language stays modern, not "dumbed down."
4. **Never hide the SOS button.** Per BR-13 and NFR-14, SOS must be reachable from the active-trip screen without navigation, scrolling, or a menu — it is a persistent, fixed-position element by design constraint, not a design preference.
5. **Fare is never buried.** The fare estimate (BR-1) is always the most visually prominent element on the booking-confirmation screen — larger type, more contrast than any other element on that screen.

## Component Philosophy

Shared components live in `packages/ui-kit` (see [FolderStructure.md](FolderStructure.md)) and are shared across Customer and Driver apps wherever the underlying need is genuinely the same (buttons, fare display, trip-status indicator, SOS button) — but Customer-specific and Driver-specific flows are not forced into a single shared component just to reduce code, when their actual UX needs diverge (e.g., the Driver app's ride-request accept/reject screen has no Customer app equivalent).

## Accessibility Baseline

- Minimum tap target size 44x44dp (platform standard).
- Color is never the sole indicator of state (e.g., trip status uses icon + text + color, not color alone) — supports both accessibility and low-connectivity scenarios where images/icons may load before color-dependent styling.
- Text scaling (OS-level font size settings) supported without breaking layout, given the elderly/varied-vision user base implied by a general local + tourist rider population.

## Consistency Across the Three Apps

While Customer app, Driver app, and Admin console serve different purposes, they share:
- The same [Theme.md](Theme.md) tokens (so brand feels consistent to a rider who later becomes a driver, or an Ops person testing the rider flow)
- The same iconography for shared concepts (ride status, payment method, SOS)
- The same error/empty-state visual language, mapped from [06_APIs/ErrorCodes.md](../06_APIs/ErrorCodes.md) and [03_Requirements/ErrorScenarios.md](../03_Requirements/ErrorScenarios.md)

## Related

- [Theme.md](Theme.md) — design tokens
- [Components.md](Components.md) — component inventory
- [Screens.md](Screens.md) — how components compose into full screens
