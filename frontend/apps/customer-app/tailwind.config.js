/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      // Mirrors src/core/theme so Tailwind classes and the theme object never drift.
      colors: {
        primary: {
          DEFAULT: '#1F2B6D',
          dark: '#151e4d',
        },
        secondary: '#FFFFFF',
        background: '#ffffff',
        text: '#11181C',
        // Brand navy scale
        brand: {
          DEFAULT: '#1F2B6D',
          dark: '#151E4D',
          deep: '#0D1230',
          hero: '#0C2453',
          accent: '#F5A623',
        },
        // Text tokens
        ink: '#11181C',
        muted: '#6B7280',
        faint: '#9CA3AF',
        // Surface / border
        surface: '#F8F9FF',
        line: '#D1D5DB',
        // Semantic
        danger: {
          DEFAULT: '#DC2626',
          light: '#FEE2E2',
        },
      },
    },
  },
  plugins: [],
}
