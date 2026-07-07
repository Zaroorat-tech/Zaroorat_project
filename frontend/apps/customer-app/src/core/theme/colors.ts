/**
 * Zaroorat design-system color tokens.
 * All colour values originate here; tailwind.config.js and StyleSheet.create
 * both reference this file to avoid drift.
 */

export const Colors = {
  // ── Brand ──────────────────────────────────────────────────────────────────
  brand: {
    /** Primary navy — used for backgrounds, headings, CTAs */
    primary: '#1F2B6D',
    primaryDark: '#151E4D',
    primaryDeep: '#0D1230',
    /** Auth hero navy — matched to the baked background of assets/intro/vehicles.png
     *  so the (non-transparent JPEG) illustration blends seamlessly into the hero. */
    hero: '#0C2453',
    /** Warm amber accent — used for primary buttons and highlights */
    accent: '#F5A623',
    accentLight: '#FFD07A',
    accentDark: '#C47A00',
    /** White wordmark / secondary */
    secondary: '#FFFFFF',
  },

  // ── Semantic ───────────────────────────────────────────────────────────────
  success: '#16A34A',
  successLight: '#DCFCE7',
  error: '#DC2626',
  errorLight: '#FEE2E2',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  info: '#3B82F6',
  infoLight: '#DBEAFE',

  // ── Neutral / Surface ──────────────────────────────────────────────────────
  white: '#FFFFFF',
  black: '#000000',

  surface: {
    light: '#F8F9FF',
    DEFAULT: '#FFFFFF',
    card: '#F3F4F6',
    dark: '#1C1C2E',
  },

  // ── Text ───────────────────────────────────────────────────────────────────
  text: {
    primary: '#11181C',
    secondary: '#6B7280',
    tertiary: '#9CA3AF',
    disabled: '#D1D5DB',
    inverse: '#FFFFFF',
    link: '#1F2B6D',
  },

  // ── Border ─────────────────────────────────────────────────────────────────
  border: {
    light: '#F3F4F6',
    DEFAULT: '#E5E7EB',
    strong: '#D1D5DB',
    dark: '#374151',
  },

  // ── Map / Location ─────────────────────────────────────────────────────────
  map: {
    road: '#E8EAF0',
    water: '#B3D9FF',
    green: '#C8E6C9',
    background: '#F5F5F0',
    gridLine: '#E0E0E8',
  },

  // ── Transparent shades ─────────────────────────────────────────────────────
  overlay: {
    light: 'rgba(255,255,255,0.08)',
    medium: 'rgba(255,255,255,0.15)',
    dark: 'rgba(0,0,0,0.4)',
    primary: 'rgba(31,43,109,0.85)',
  },
} as const;

export type ColorToken = typeof Colors;
