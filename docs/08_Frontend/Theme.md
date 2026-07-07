# Theme

> Status: Reviewed — 2026-07-02

Design tokens shared across Customer app, Driver app (via `packages/ui-kit`, see [FolderStructure.md](FolderStructure.md)) and referenced by [DesignSystem.md](DesignSystem.md) / [Components.md](Components.md). Placeholder/brand-neutral values below — swap for final brand colors before UI implementation begins; the structure and semantic naming should not change even if exact hex values do.

## Color Tokens (Semantic, Not Literal)

| Token | Purpose |
|---|---|
| `color.primary` | Primary brand color — CTAs, active states |
| `color.secondary` | Secondary accent |
| `color.success` | Trip completed, verification approved |
| `color.warning` | Seasonal fare adjustment notice, low-connectivity indicator |
| `color.danger` | SOS button, cancellation, rejection states — must have the highest contrast/visibility of any color in the system given its safety role (FR-31) |
| `color.surface` | Card/screen backgrounds |
| `color.textPrimary` / `color.textSecondary` | Body text hierarchy |
| `color.border` | Dividers, input borders |

**SOS/danger color is a special case:** given BR-13 (SOS must always be accessible and visible), `color.danger` is reserved exclusively for the SOS button and true error states — never reused for routine warnings, so it retains urgency-signaling value.

## Typography Scale

| Token | Use |
|---|---|
| `type.display` | Fare amount display (must be legible outdoors, in bright sunlight — a real constraint given rides are booked outside) |
| `type.heading` | Screen titles |
| `type.body` | Standard text |
| `type.caption` | Secondary/meta text (timestamps, trip IDs) |

**Legibility requirement (NFR-15):** minimum font sizes are set higher than typical app defaults to remain readable on low-end Android devices and in outdoor sunlight glare — validated against real devices representative of the target market, not just simulators.

## Spacing & Layout

Standard 4px base unit scale (`space.xs` = 4, `space.sm` = 8, `space.md` = 16, `space.lg` = 24, `space.xl` = 32) — consistent across Customer app, Driver app, and Admin console.

## Dark Mode

Not required for V1 (see [00_Project_Overview/ProjectScope.md](../00_Project_Overview/ProjectScope.md) — not listed as MVP scope), but the token-based approach above is structured so dark-mode values can be added later without restructuring components, since components reference semantic tokens (`color.surface`) rather than hardcoded hex values.

## Localization Readiness

Typography tokens must accommodate Urdu/Kashmiri script rendering (right-to-left and different glyph shapes) even though deep localization is post-MVP ([00_Project_Overview/ProjectScope.md](../00_Project_Overview/ProjectScope.md)) — choosing a font stack now that has real Urdu/Kashmiri glyph support avoids a font-swap rework later.

## Related

- [DesignSystem.md](DesignSystem.md) — how these tokens compose into the broader system
- [Components.md](Components.md) — components consuming these tokens
