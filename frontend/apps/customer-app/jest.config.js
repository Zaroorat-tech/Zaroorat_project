/** Jest config — unit tests for pure logic (validation, api, store). */
module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testMatch: ['**/__tests__/**/*.test.[jt]s?(x)', '**/*.test.[jt]s?(x)'],
  clearMocks: true,
  collectCoverageFrom: [
    'src/modules/authentication/**/*.{ts,tsx}',
    'src/core/constants/country.ts',
    'src/core/storage/**/*.ts',
    '!**/__tests__/**',
    '!**/index.ts',
    '!**/types/**',
    '!**/*.d.ts',
  ],
  coverageReporters: ['text-summary', 'lcov'],
  coverageThreshold: {
    global: { statements: 80, branches: 65, functions: 78, lines: 80 },
  },
};
