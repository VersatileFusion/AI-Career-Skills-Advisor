module.exports = {
  // Test environment
  testEnvironment: "node",

  // Setup files
  setupFilesAfterEnv: ["<rootDir>/tests/setup.js"],

  // Test file patterns
  testMatch: ["<rootDir>/tests/**/*.test.js", "<rootDir>/tests/**/*.spec.js"],

  // Coverage configuration
  collectCoverage: true,
  collectCoverageFrom: [
    "routes/**/*.js",
    "models/**/*.js",
    "middleware/**/*.js",
    "server.js",
    "!**/node_modules/**",
    "!**/tests/**",
    "!**/coverage/**",
  ],

  coverageDirectory: "coverage",
  coverageReporters: ["text", "lcov", "html"],

  // Coverage thresholds
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },

  // Test timeout
  testTimeout: 30000,

  // Verbose output
  verbose: true,

  // Clear mocks between tests
  clearMocks: true,

  // Restore mocks between tests
  restoreMocks: true,

  // Module file extensions
  moduleFileExtensions: ["js", "json"],

  // Transform configuration
  transform: {},

  // Ignore patterns
  testPathIgnorePatterns: ["/node_modules/", "/coverage/", "/logs/"],

  // Environment variables for tests
  setupFiles: ["<rootDir>/tests/setup.js"],

  // Global variables
  globals: {
    "ts-jest": {
      useESM: true,
    },
  },

  // Reporters
  reporters: [
    "default",
    [
      "jest-junit",
      {
        outputDirectory: "coverage",
        outputName: "junit.xml",
        classNameTemplate: "{classname}",
        titleTemplate: "{title}",
        ancestorSeparator: " › ",
        usePathForSuiteName: true,
      },
    ],
  ],

  // Watch plugins
  watchPlugins: [
    "jest-watch-typeahead/filename",
    "jest-watch-typeahead/testname",
  ],

  // Notify mode
  notify: true,

  // Error on coverage threshold failure
  errorOnDeprecated: true,

  // Force exit after tests
  forceExit: true,

  // Detect open handles
  detectOpenHandles: true,

  // Detect memory leaks
  detectLeaks: true,

  // Maximum workers
  maxWorkers: "50%",
};
