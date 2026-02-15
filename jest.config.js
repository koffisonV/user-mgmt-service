/**
 * Jest Configuration
 *
 * Key settings:
 * - testEnvironment: "node" - runs tests in Node.js environment
 * - testMatch: array of patterns for finding test files
 * - collectCoverageFrom: which files to measure code coverage on
 * - testTimeout: allows longer for integration tests with database
 */

module.exports = {
  testEnvironment: "node",

  testMatch: [
    "**/tests/**/*.test.js",
    "**/?(*.)+(spec|test).js",
  ],

  collectCoverageFrom: [
    "src/**/*.js",
    "!src/index.js",
    "!src/**/config/*.js",
  ],

  coverageThreshold: {
    global: {
      branches: 30,
      functions: 30,
      lines: 30,
      statements: 30,
    },
  },

  testTimeout: 10000,

  verbose: true,
};
