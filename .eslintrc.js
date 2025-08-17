module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true,
    jest: true,
  },

  extends: ["eslint:recommended", "plugin:node/recommended"],

  parserOptions: {
    ecmaVersion: 2021,
    sourceType: "module",
  },

  rules: {
    // Error prevention
    "no-console": "warn",
    "no-debugger": "error",
    "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    "no-undef": "error",
    "no-var": "error",

    // Code quality
    "prefer-const": "error",
    "no-const-assign": "error",
    "no-dupe-keys": "error",
    "no-dupe-args": "error",
    "no-dupe-class-members": "error",
    "no-dupe-else-if": "error",
    "no-duplicate-imports": "error",
    "no-func-assign": "error",
    "no-import-assign": "error",
    "no-obj-calls": "error",
    "no-redeclare": "error",
    "no-unreachable": "error",

    // Best practices
    eqeqeq: ["error", "always"],
    curly: ["error", "all"],
    "default-case": "error",
    "default-case-last": "error",
    "dot-notation": "error",
    "no-eval": "error",
    "no-implied-eval": "error",
    "no-new-func": "error",
    "no-script-url": "error",
    "no-self-compare": "error",
    "no-sequences": "error",
    "no-throw-literal": "error",
    "no-unmodified-loop-condition": "error",
    "no-useless-call": "error",
    "no-useless-concat": "error",
    "no-useless-return": "error",
    "prefer-promise-reject-errors": "error",
    "require-await": "error",
    yoda: "error",

    // ES6+ features
    "arrow-spacing": "error",
    "no-duplicate-imports": "error",
    "no-useless-constructor": "error",
    "prefer-arrow-callback": "error",
    "prefer-template": "error",
    "template-curly-spacing": "error",

    // Node.js specific
    "node/no-unsupported-features/es-syntax": "off",
    "node/no-missing-import": "off",
    "node/no-unpublished-import": "off",

    // Code style
    indent: ["error", 4, { SwitchCase: 1 }],
    quotes: ["error", "single", { avoidEscape: true }],
    semi: ["error", "always"],
    "comma-dangle": ["error", "never"],
    "comma-spacing": ["error", { before: false, after: true }],
    "comma-style": ["error", "last"],
    "key-spacing": ["error", { beforeColon: false, afterColon: true }],
    "keyword-spacing": ["error", { before: true, after: true }],
    "object-curly-spacing": ["error", "always"],
    "array-bracket-spacing": ["error", "never"],
    "space-before-blocks": "error",
    "space-before-function-paren": ["error", "never"],
    "space-in-parens": ["error", "never"],
    "space-infix-ops": "error",
    "space-unary-ops": ["error", { words: true, nonwords: false }],
    "spaced-comment": ["error", "always"],
    "template-tag-spacing": "error",

    // Line breaks and spacing
    "eol-last": "error",
    "no-multiple-empty-lines": ["error", { max: 2, maxEOF: 1 }],
    "no-trailing-spaces": "error",
    "no-empty-lines": ["error", { max: 2, maxEOF: 1 }],

    // Function and variable declarations
    "func-call-spacing": "error",
    "function-paren-newline": ["error", "consistent"],
    "no-confusing-arrow": "error",
    "no-useless-rename": "error",
    "object-shorthand": "error",
    "prefer-destructuring": ["error", { array: true, object: true }],
    "prefer-rest-params": "error",
    "prefer-spread": "error",

    // Async/await
    "no-async-promise-executor": "error",
    "no-promise-executor-return": "error",
    "require-atomic-updates": "error",

    // Security
    "no-eval": "error",
    "no-implied-eval": "error",
    "no-new-func": "error",
    "no-script-url": "error",
  },

  overrides: [
    {
      files: ["tests/**/*.js"],
      env: {
        jest: true,
      },
      rules: {
        "no-console": "off",
        "no-unused-vars": "off",
      },
    },
    {
      files: ["server.js", "routes/**/*.js"],
      env: {
        node: true,
      },
      rules: {
        "no-console": "off",
      },
    },
  ],

  globals: {
    // Jest globals
    describe: "readonly",
    it: "readonly",
    test: "readonly",
    expect: "readonly",
    beforeEach: "readonly",
    afterEach: "readonly",
    beforeAll: "readonly",
    afterAll: "readonly",
    jest: "readonly",

    // Browser globals
    window: "readonly",
    document: "readonly",
    console: "readonly",
    setTimeout: "readonly",
    clearTimeout: "readonly",
    setInterval: "readonly",
    clearInterval: "readonly",
    fetch: "readonly",
    localStorage: "readonly",
    sessionStorage: "readonly",
  },
};
