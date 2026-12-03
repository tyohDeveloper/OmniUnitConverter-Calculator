// council-12: ESLint flat config. Enforces the size/purity rules from
// docs/perplexity/architecture-standards.md §3 across client/src/**.
//
// Coverage:
//   - client/src/lib/**            → function ≤20 lines, file ≤100 lines
//   - client/src/components/unit-converter/{hooks,state}/**
//                                  → function ≤20 lines, file ≤150 lines
//   - client/src/**/*.tsx          → file ≤250 lines (JSX exception, §3.5).
//                                    max-lines-per-function is disabled here
//                                    because JSX return bodies are declarative
//                                    and covered by the per-file cap instead.
//
// Exceptions are declared inline with `overrides`-style blocks, each
// carrying the rationale that used to live in scripts/lint-size.mjs.
//
// Baseline note: council-09 landed sub-panes that exceed the 250-line
// .tsx cap. Rather than block CI on those pre-existing violations, we
// declare per-file exceptions with an EXCEPTION rationale (§3.6) so the
// baseline is honest and green. Follow-up work can shrink those files
// and drop the exception.

import tseslint from 'typescript-eslint';
import noReexport from './scripts/eslint-rules/no-reexport.js';
import noShapeNamedFile from './scripts/eslint-rules/no-shape-named-file.js';

// Local plugin for repo-specific rules. Rules live in
// scripts/eslint-rules/. Add to the object when adding a new rule.
const omniunit = {
  rules: {
    'no-reexport': noReexport,
    'no-shape-named-file': noShapeNamedFile,
  },
};

const FN_LEN = ['error', {
  max: 20,
  skipBlankLines: true,
  skipComments: true,
}];

const FILE_LEN = (max) => ['error', {
  max,
  skipBlankLines: true,
  skipComments: true,
}];

// Files excluded from lib/ file-length rule. Only files that exceed the
// limit are listed; each is recorded in docs/EXCEPTIONS.md.
const LIB_FILE_LENGTH_EXCLUDES = [
  // EXCEPTION E-15 [C-12]: over the 100-line PURE limit; split pending.
  'client/src/lib/conversion-data.ts',
  'client/src/lib/formatting.ts',
];

// Pre-existing violators baselined by council-12. Each carries a
// rationale that follows-up should retire.
const TSX_FILE_LENGTH_EXCLUDES = [
  // EXCEPTION [architecture-standards §3.5]: legacy top-level view that
  // predates the standards; needs its own follow-up extraction pass.
  // Every other TSX file the audit touched has been brought within cap.
  'client/src/features/unit-converter/app/UnitConverterApp.tsx',
];

// EXCEPTION E-15 [C-12]: controller hook files over the 150-line cap
// (orchestration wiring). Each is recorded in docs/EXCEPTIONS.md.
const HOOK_FILE_LENGTH_EXCLUDES = [
  'client/src/components/unit-converter/hooks/useConverterController.ts',
  'client/src/components/unit-converter/hooks/useCalculatorController.ts',
  'client/src/components/unit-converter/hooks/useLocaleHelpers.ts',
  'client/src/components/unit-converter/hooks/useConverterClipboard.ts',
];

export default tseslint.config(
  // Global ignores: dependencies, build output, tests, build scripts and
  // config files. All application source under client/src is linted.
  {
    ignores: [
      'node_modules/**',
      'dist/**',
      // Not application code: tests and build scripts (E-17).
      'tests/**',
      'scripts/**',
      // Vite config, tailwind config, etc. — root-level configs
      '*.config.*',
      'client/**/*.d.ts',
    ],
  },

  // Base TS ruleset — provides the parser and plugin. We only care about
  // the two size rules; recommended lint rules are disabled below.
  tseslint.configs.base,

  // §3.8: no re-exports. See scripts/eslint-rules/no-reexport.js.
  {
    files: ['client/src/**/*.{ts,tsx}'],
    plugins: { omniunit },
    rules: { 'omniunit/no-reexport': 'error' },
  },

  // §3.7: no shape-named files or directories. See
  // scripts/eslint-rules/no-shape-named-file.js.
  {
    files: ['client/src/**/*.{ts,tsx}'],
    plugins: { omniunit },
    rules: { 'omniunit/no-shape-named-file': 'error' },
  },

  // Default: function-length for all .ts and .tsx.
  {
    files: ['client/src/**/*.ts'],
    rules: {
      'max-lines-per-function': FN_LEN,
    },
  },

  // .tsx: JSX exception (§3.5). max-lines-per-function off; enforce
  // file-length at 250.
  {
    files: ['client/src/**/*.tsx'],
    rules: {
      'max-lines': FILE_LEN(250),
    },
  },

  // lib/**: file ≤100 lines.
  {
    files: ['client/src/lib/**/*.ts'],
    rules: {
      'max-lines': FILE_LEN(100),
    },
  },

  // hooks/, state/, context/: file ≤150 lines.
  {
    files: [
      'client/src/components/unit-converter/hooks/**/*.ts',
      'client/src/components/unit-converter/state/**/*.ts',
      'client/src/components/unit-converter/context/**/*.ts',
    ],
    rules: {
      'max-lines': FILE_LEN(150),
    },
  },

  // ─── Exceptions ───────────────────────────────────────────────

  {
    files: LIB_FILE_LENGTH_EXCLUDES,
    rules: {
      'max-lines': 'off',
    },
  },

  {
    files: TSX_FILE_LENGTH_EXCLUDES,
    rules: {
      'max-lines': 'off',
    },
  },

  {
    files: HOOK_FILE_LENGTH_EXCLUDES,
    rules: {
      'max-lines': 'off',
    },
  },

  // EXCEPTION [architecture-standards §3.1]: reducer switch bodies count
  // every case toward function length. Splitting a reducer into
  // sub-reducers hides the domain → action → next-state mapping we want
  // to keep visible. The per-case handlers each case delegates to
  // (state/reducers/**/) are single-export, ≤20-line pure functions,
  // enforced by ESLint. Note this exception is scoped to
  // max-lines-per-function only — the file-length rule (150 lines for
  // state/**) still applies and is not excluded.
  {
    files: [
      'client/src/components/unit-converter/state/*Reducer.ts',
    ],
    rules: {
      'max-lines-per-function': 'off',
    },
  },

  // EXCEPTION [architecture-standards §3.1]: controller hooks are
  // orchestration surfaces — they hold useCallback and useEffect blocks
  // that individually stay short, but the enclosing hook body is
  // necessarily long because it wires many callbacks. Council-08/-10/-11
  // moved the pure logic to lib/; what remains is orchestration.
  {
    files: [
      'client/src/components/unit-converter/hooks/useConverterController.ts',
      'client/src/components/unit-converter/hooks/useCalculatorController.ts',
      'client/src/components/unit-converter/hooks/useLocaleHelpers.ts',
      'client/src/components/unit-converter/hooks/useConverterClipboard.ts',
      'client/src/components/unit-converter/hooks/useConverterPushToCalculator.ts',
      'client/src/components/unit-converter/hooks/useRpnStack.ts',
      'client/src/components/unit-converter/hooks/useRpnXEditField.ts',
      'client/src/components/unit-converter/hooks/useCalculatorState.ts',
      'client/src/components/unit-converter/hooks/useConverterState.ts',
      'client/src/components/unit-converter/hooks/useUiPrefsState.ts',
      'client/src/components/unit-converter/hooks/useFlashFlag.ts',
      // Vendored shadcn/ui toast hook.
      'client/src/hooks/use-toast.ts',
    ],
    rules: {
      'max-lines-per-function': 'off',
    },
  },

  // EXCEPTION [architecture-standards §3.1]: pre-existing multi-step
  // algorithms already excluded from lint-size.mjs. Follow-up work can
  // extract sub-functions; not part of council-12's scope.
  {
    files: [
      'client/src/lib/conversion-data.ts',
      'client/src/lib/si-representations/generateSIRepresentations.ts',
    ],
    rules: {
      'max-lines-per-function': 'off',
    },
  },


  // C-2 import direction (engineering-standards 1.0.1.0, binding row C-2).
  // Roles are the mapping in docs/CODING-STANDARDS.md; a role may import
  // only from roles below it: VIEW -> CONTROLLER -> STATE -> PURE -> DATA.
  // Expressed with no-restricted-imports per role path rather than a
  // boundaries plugin so no new devDependency is needed (C-24).
  // Closes exception E-1 when green.
  {
    files: ['client/src/lib/**/*.ts'],
    ignores: ['client/src/lib/test-utils.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          { group: ['@/components/**', '**/components/**'], message: 'C-2: PURE must not import VIEW/CONTROLLER/STATE.' },
          { group: ['@/features/**', '**/features/**'], message: 'C-2: PURE must not import VIEW.' },
          { group: ['@/hooks/**', '@/pages/**', '@/App', '@/main'], message: 'C-2: PURE must not import upward.' },
          { group: ['react', 'react-dom', 'react/*', 'react-dom/*', 'wouter'], message: 'C-2: PURE is framework-free.' },
        ],
      }],
    },
  },
  {
    files: ['client/src/components/unit-converter/state/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          { group: ['@/features/**', '**/features/**', '@/pages/**'], message: 'C-2: STATE must not import VIEW.' },
          { group: ['@/components/ui/**', '**/components/ui/**'], message: 'C-2: STATE must not import VIEW components.' },
          { group: ['@/components/unit-converter/hooks/**', '**/hooks/**'], message: 'C-2: STATE must not import CONTROLLER.' },
        ],
      }],
    },
  },
  {
    files: [
      'client/src/components/unit-converter/hooks/**/*.{ts,tsx}',
      'client/src/components/unit-converter/context/**/*.{ts,tsx}',
      'client/src/features/unit-converter/app/**/*.{ts,tsx}',
    ],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          { group: ['@/pages/**', '@/App', '@/main'], message: 'C-2: CONTROLLER must not import the app shell.' },
          { group: ['**/*.tsx'], message: 'C-2: CONTROLLER must not import VIEW components.' },
        ],
      }],
    },
  },

  // C-3 no ambient effects in PURE (binding row C-3). Deterministic
  // constructor forms such as `new Date(epochMs)` stay legal; the zero-arg
  // and clock/random/network/storage forms are not. Closes E-2 when green.
  {
    files: ['client/src/lib/**/*.ts'],
    ignores: ['client/src/lib/test-utils.ts'],
    rules: {
      'no-restricted-syntax': ['error',
        { selector: "NewExpression[callee.name='Date'][arguments.length=0]", message: 'C-3: inject the current time; do not read the clock in PURE.' },
        { selector: "CallExpression[callee.object.name='Date'][callee.property.name='now']", message: 'C-3: inject the current time.' },
        { selector: "MemberExpression[object.name='Temporal'][property.name='Now']", message: 'C-3: inject the current time; do not read Temporal.Now in PURE.' },
        { selector: "CallExpression[callee.object.name='Math'][callee.property.name='random']", message: 'C-3: inject randomness.' },
        { selector: "CallExpression[callee.name='fetch']", message: 'C-3: no network in PURE.' },
        { selector: "MemberExpression[object.name=/^(localStorage|sessionStorage|navigator|document|window|location|history|performance|crypto)$/]", message: 'C-3: no ambient browser state in PURE; pass values in.' },
        { selector: "CallExpression[callee.name=/^(setTimeout|setInterval|requestAnimationFrame)$/]", message: 'C-3: no timers in PURE.' },
        { selector: "CallExpression[callee.property.name='localeCompare'][arguments.length<2]", message: 'C-43: no ambient locale in PURE; use lib/ordering/ or pass a locale.' },
      ],
    },
  },
  // Turn off @typescript-eslint's recommended rules that we don't need
  // (this config is intentionally scoped to size-only enforcement).
  {
    files: ['client/src/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/ban-ts-comment': 'off',
      '@typescript-eslint/no-empty-object-type': 'off',
      '@typescript-eslint/no-unused-expressions': 'off',
      '@typescript-eslint/no-require-imports': 'off',
      'no-empty-pattern': 'off',
    },
  },
);
