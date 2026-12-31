import js from "@eslint/js";
import tseslint from "@typescript-eslint/eslint-plugin";
import tsparser from "@typescript-eslint/parser";

// Compiler flags left off in tsconfig.json as mostly noise (#920):
// exactOptionalPropertyTypes rejects passing an optional prop through as
// undefined, and noPropertyAccessFromIndexSignature only changes how keys are
// written. They are noted here because tsconfig.json must stay plain JSON.
//
// Lint rules left out as mostly style or noise (#920): strictTypeChecked,
// stylisticTypeChecked and strict-boolean-expressions. no-unnecessary-condition
// is left out too, because it flags needed guards on cast data.
//
// src/tests/tsconfig.json turns noUncheckedIndexedAccess off: tests index
// fixtures and mock calls they set up themselves, and a miss fails the test
// anyway.
const TYPESCRIPT_FILES = { files: ["**/*.{ts,tsx,mts,cts}"] };
// Jest and end-to-end tests
const TEST_FILES = ["src/tests/**", "e2e/**", "**/*.test.ts", "**/*.test.tsx"];
const BOOLEAN_NAME_PREFIXES = [
  "is",
  "has",
  "can",
  "should",
  "will",
  "did",
  "wants",
];

// API response fields (ok, success), content keys in frontmatter and quiz YAML
// (published, featured, risk), HTML attributes (required, aria-invalid) and
// the SDR discovery wire format (isNotAsked: the "Not asked" answer state)
// and the browser's LayoutShift entry (hadRecentInput)
const EXTERNALLY_NAMED_BOOLEANS =
  "^(ok|success|published|featured|risk|required|aria-invalid|isNotAsked|hadRecentInput)$";

// Negated boolean names (naming-conventions.mdc: "Never use negative names").
// Tested against the name with its prefix removed, so `isNotValid` arrives as
// `NotValid`. Two shapes, each anchored on a camelCase word:
// - a whole negating word: Not, No, Non, Never, Without. The next letter must
//   start a new word, so Notice, Node, Notes and None pass.
// - a word starting with Un. English has no rule that separates Unverified
//   from Unique, so the real words are listed; add to the list when a new one
//   is flagged.
// In-/Dis- words (isInvalid, isDisabled) are left to review: they mirror HTML
// attributes, and the prefixes open far more real words than negations.
const UN_WORDS_THAT_ARE_NOT_NEGATIONS =
  "ique|it|if|ion|iver|ix|icode|ilateral|ison|der|til|animous|cle";
const NEGATED_BOOLEAN_NAME = `(Not|No|Non|Never|Without)(?=[A-Z0-9]|$)|Un(?!${UN_WORDS_THAT_ARE_NOT_NEGATIONS})[a-z]`;

// The site's phone number in any spacing: (289) 539-0098, +12895390098
const COMPANY_PHONE_DIGITS = "/539\\D?0098/";

export default [
  {
    // Build output, coverage, agent worktrees, and Stryker's sandbox (a copy
    // of the project) and report output
    ignores: [
      ".stryker-tmp/",
      "reports/",
      "coverage/",
      ".next/",
      ".next-*/",
      ".claude/",
      "next-env.d.ts",
    ],
  },
  js.configs.recommended,
  {
    files: ["**/*.js", "**/*.ts", "**/*.tsx"],
    languageOptions: {
      parser: tsparser,
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: "module",
      },
      globals: {
        React: "readonly",
        process: "readonly",
        window: "readonly",
        document: "readonly",
        console: "readonly",
        fetch: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        URL: "readonly",
        Request: "readonly",
        Headers: "readonly",
        Response: "readonly",
        HTMLInputElement: "readonly",
        HTMLFormElement: "readonly",
        HTMLButtonElement: "readonly",
        HTMLTextAreaElement: "readonly",
        HTMLSelectElement: "readonly",
        HTMLDivElement: "readonly",
        HTMLElement: "readonly",
        HTMLHeadingElement: "readonly",
        MediaQueryListEvent: "readonly",
        MouseEvent: "readonly",
        Node: "readonly",
        AbortController: "readonly",
        URLSearchParams: "readonly",
        alert: "readonly",
        Error: "readonly",
      },
    },
    plugins: {
      "@typescript-eslint": tseslint,
    },
    rules: {
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": "error",
      // console.warn and console.error are how server code logs. console.log
      // is a leftover unless it writes a deliberate log line, which says so
      // in an eslint-disable comment.
      "no-console": ["error", { allow: ["warn", "error"] }],
      "@next/next/no-img-element": "off",
    },
    settings: {
      reportUnusedDisableDirectives: false,
    },
  },
  ...tseslint.configs["flat/recommended-type-checked"].map((config) => ({
    ...config,
    ...TYPESCRIPT_FILES,
  })),
  {
    // The typed rules for all TypeScript (#920), with the type information
    // they need. naming-convention makes boolean names read as a yes/no
    // question (naming-conventions.mdc) and name the positive case; names
    // fixed by a wire format or by HTML are exempt.
    ...TYPESCRIPT_FILES,
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-deprecated": "error",
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/switch-exhaustiveness-check": [
        "error",
        { considerDefaultExhaustiveForUnions: true },
      ],
      "@typescript-eslint/no-unsafe-type-assertion": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/restrict-template-expressions": [
        "error",
        { allowNumber: true },
      ],
      // React ignores what a handler returns, so an async one is safe
      "@typescript-eslint/no-misused-promises": [
        "error",
        { checksVoidReturn: { attributes: false } },
      ],
      "@typescript-eslint/naming-convention": [
        "error",
        {
          selector: [
            "variable",
            "parameter",
            "typeProperty",
            "classProperty",
            "parameterProperty",
          ],
          types: ["boolean"],
          format: ["PascalCase"],
          prefix: BOOLEAN_NAME_PREFIXES,
          custom: { regex: NEGATED_BOOLEAN_NAME, match: false },
          filter: { regex: EXTERNALLY_NAMED_BOOLEANS, match: false },
        },
      ],
    },
  },
  {
    // The rules that fight mocking, off for tests only: partial mocks are
    // untyped or cast, mocked methods are passed unbound, and a mocked async
    // call is often typed as returning void.
    files: TEST_FILES,
    rules: {
      "@typescript-eslint/no-unsafe-argument": "off",
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-call": "off",
      "@typescript-eslint/no-unsafe-declaration-merging": "off",
      "@typescript-eslint/no-unsafe-enum-comparison": "off",
      "@typescript-eslint/no-unsafe-function-type": "off",
      "@typescript-eslint/no-unsafe-member-access": "off",
      "@typescript-eslint/no-unsafe-return": "off",
      "@typescript-eslint/no-unsafe-type-assertion": "off",
      "@typescript-eslint/no-unsafe-unary-minus": "off",
      "@typescript-eslint/no-non-null-assertion": "off",
      "@typescript-eslint/unbound-method": "off",
      "@typescript-eslint/await-thenable": "off",
    },
  },
  {
    // Command-line scripts and the jest setup print to stdout by design
    files: ["scripts/**", "*.js", "*.cjs", "*.mjs"],
    rules: {
      "no-console": "off",
    },
  },
  {
    // The phone number is written once, in src/lib/company-phone.ts; every
    // other module imports it. Matches the display and tel: forms in string
    // literals, template literals and JSX text.
    files: ["src/**/*.ts", "src/**/*.tsx"],
    ignores: [
      "src/lib/company-phone.ts",
      "src/tests/**",
      "**/*.test.ts",
      "**/*.test.tsx",
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...[
          `Literal[value=${COMPANY_PHONE_DIGITS}]`,
          `TemplateElement[value.raw=${COMPANY_PHONE_DIGITS}]`,
          `JSXText[value=${COMPANY_PHONE_DIGITS}]`,
        ].map((selector) => ({
          selector,
          message:
            "Import COMPANY_PHONE_DISPLAY or COMPANY_PHONE_TEL_HREF from @/lib/company-phone instead of writing the phone number.",
        })),
      ],
    },
  },
  {
    // tsc already reports undefined names, with the real DOM and Node types;
    // typescript-eslint recommends no-undef off for TypeScript
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      "no-undef": "off",
    },
  },
  {
    files: ["**/*.test.ts", "**/*.test.tsx", "**/tests/**/*.tsx"],
    languageOptions: {
      globals: {
        React: "readonly",
        screen: "readonly",
        global: "readonly",
        process: "readonly",
        window: "readonly",
        document: "readonly",
        HeadersInit: "readonly",
        RequestInit: "readonly",
        NodeJS: "readonly",
        Error: "readonly",
        jest: "readonly",
        browser: "readonly",
        node: "readonly",
        Headers: "readonly",
        Response: "readonly",
        ResponseType: "readonly",
        Request: "readonly",
      },
    },
    rules: {
      "no-console": "off",
      "no-redeclare": "off",
      "no-undef": "off",
    },
  },
];
