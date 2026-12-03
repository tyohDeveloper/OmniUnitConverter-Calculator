# Standards Exceptions

Policy: `tyohDeveloper/engineering-standards` release 1.3.0.0. Rule C-27: every departure has a rule, reason, owner and review date. Review dates are checked at each architecture review; an expired entry is a finding.

| ID | Rule | Gap | Reason | Owner | Review by |
|---|---|---|---|---|---|
| E-8 | C-11 function length | Excluded from `max-lines-per-function`, each over 20 lines: the four `state/*Reducer.ts` switch bodies; 11 controller hooks in `components/unit-converter/hooks/` (listed in `eslint.config.js`); the vendored shadcn/ui hook `client/src/hooks/use-toast.ts`; the multi-step algorithms `lib/conversion-data.ts` and `lib/si-representations/generateSIRepresentations.ts`. `scripts/lint-size.mjs` also skips `lib/units/measurementSystem.ts`, a data object its line heuristic misreads (ESLint passes it) | Rationale recorded inline in `eslint.config.js` (predecessor §3.1 carve-outs). Exclusions that no longer hide an overage were removed (#32) | David Hoyt | 2027-04-30 |
| E-10 | C-19 CI parity (same build everywhere) | All CI jobs (`build`, `standards-record`, `e2e`, `release`) are pinned to `ubuntu-24.04` instead of `ubuntu-latest`, so every job runs on the same image | Playwright 1.59.x cannot install chromium on Ubuntu 26.04; review when Playwright supports the latest runner image (#9) | David Hoyt | 2027-01-31 |
| E-9 | C-12 VIEW file limit | One legacy top-level view exceeds 250 lines (per-file override in `eslint.config.js`) | Pre-dates the standards; extraction pass pending | David Hoyt | 2027-04-30 |
| E-12 | AX-1 (WCAG 2.2 SC 2.5.8 target size) | 29 category navigation buttons are under 24 by 24 CSS px without spacing | Listed in the AX-7 baseline; needs a navigation layout change | David Hoyt | 2027-04-30 |
| E-13 | AX-2 (WCAG 2.2 SC 2.5.3 label in name) | 7 copy and result buttons have an `aria-label` that does not contain their visible text | Listed in the AX-7 baseline; needs per-button label changes | David Hoyt | 2027-04-30 |
| E-14 | VW-4 design tokens | `client/src/index.css` mixes custom properties with Tailwind imports and base styles; about 30 literal colors and 5 Tailwind palette classes remain in `client/src` | Move literals into tokens and the custom properties into a token-only stylesheet | David Hoyt | 2027-04-30 |
| E-15 | C-12 file size | Six files over their role limit, excluded in `eslint.config.js` (ESLint counts, blank and comment lines skipped): `lib/conversion-data.ts` 824 and `lib/formatting.ts` 213 (PURE, 100); `useConverterClipboard.ts` 328, `useLocaleHelpers.ts` 233, `useConverterController.ts` 165 and `useCalculatorController.ts` 153 (CONTROLLER, 150). `scripts/lint-size.mjs` also skips its raw count for `lib/units/categoryDimensions.ts`, within the limit as ESLint counts it | Hidden by config exclusions without an entry until #32. Split each file by domain | David Hoyt | 2027-04-30 |
| E-16 | C-6 one export per file (PURE) | `scripts/lint-size.mjs` excludes 12 PURE files that export more than one function or const: `computeJulianConversion.ts`, `julianJdn.ts`, `conversion-data.ts`, `formatting.ts`, `localization.ts`, `translateUnit.ts`, `siDerivedUnits.ts`, `categoryDimensions.ts`, `prefixes.ts`, `prefixExponents.ts`, `siBaseUnits.ts`, `normalizeMassUnit.ts`. Eleven files carry an inline `EXCEPTION [§3.2]` for a type exported beside its function: `buildComparisonRows.ts`, `buildRpnEntryFromText.ts`, `computeCalcResult.ts`, `reexpressRpnEntry.ts`, `parseDirectEntry.ts`, `siDerivedUnits.ts` (lib) and `useConverterClipboard.ts`, `useConverterPushToCalculator.ts`, `useLocaleHelpers.ts`, `useRpnXEditField.ts`, `useUiPrefsState.ts` (hooks) | Reasons in `scripts/lint-size.mjs` and the inline comments. Split the multi-export modules; move co-located types to their own files where the type is shared | David Hoyt | 2027-04-30 |
| E-17 | C-11, C-12, C-2, C-3 lint coverage | `tests/**` and `scripts/**` are not linted by ESLint | Test and build code, not application source; all of `client/src` is linted | David Hoyt | 2027-04-30 |
| E-18 | TS-7 no barrels | `lib/temporal/temporal.ts` re-exports the Temporal polyfill under an app-owned path; the `no-reexport` rule skips files marked `EXCEPTION [§3.8]` | Single source for the Temporal implementation, so the polyfill can be replaced by native Temporal without touching consumers | David Hoyt | 2027-04-30 |
| E-20 | AX-6 localized accessible names (C-32) | 14 of the 24 `aria-label` values on the main view stay English under `ar` (11 distinct strings: "Notifications (F8)", "Open help", "Open sources", "Version …", "Main tabs", "Copy base factor", "Copy SI base units", "Swap units", "Copy result", "Copy conversion ratio", "Edit X register"); the labels are literals in the views, not translation keys | Found by a probe of the main view in `en` and `ar` (#32). Move each label to a translation key and add an e2e test that no `aria-label` stays English under `ar` | David Hoyt | 2027-02-28 |

## Accessibility baseline (AX-7)

Baseline file: [`tests/e2e/accessibility-baseline.json`](../tests/e2e/accessibility-baseline.json), checked by `tests/e2e/accessibility.e2e.ts` in the e2e job. The scan covers the three tabs, and the help panel, sources panel and simple calculator pane within their containers. Each entry carries an owner and an expiry; the test fails on any violation not listed, on a listed violation that no longer occurs, and on an expired entry. Entries belong to E-12 and E-13.

Closed exceptions are moved to a "Closed" table below with the closing commit.

## Closed

| ID | Rule | Closed by |
|---|---|---|
| E-1 | C-2 | `no-restricted-imports` per role in `eslint.config.js` (this change); residual case recorded as E-11 |
| E-2 | C-3 | `no-restricted-syntax` for PURE in `eslint.config.js` (this change); zero findings |
| E-3 | C-20 | `knip` as `lint:dead` in the build gate; first run removed 52 unused UI scaffolds, 6 unused lib files, 24 unused exports and 37 unused dependencies |
| E-4 | C-26 | `THIRD_PARTY_LICENSES.md` generated by `npm run licenses`; CI fails if stale or if a GPL/AGPL/LGPL-3.0 license appears |
| E-5 | C-31 | `secretlint` with the recommended preset as `lint:secrets` in the build gate |
| E-11 | C-2 | `context/**` remapped to CONTROLLER in `docs/CODING-STANDARDS.md` and the C-2 override removed (`50e3fa6`); the row had been deleted instead of moved here (#35) |
| E-7 | C-41 | `tests/e2e/rtl-locale.e2e.ts`: layout stays LTR under `ar`; Latin numerals by default, Arabic-Indic only via the numeral preference |
| E-6 | C-43 | engineering-standards 1.0.1.0 clarified that a PLATFORM-PURE split is optional when PURE takes the locale as a parameter; `formatting.ts` already does |
| E-19 | C-3, C-43 | #25 declared orderings in `lib/ordering/`; #26 the current moment is passed into PURE from CONTROLLER. `no-restricted-syntax` now bans zero-argument `localeCompare` and `Temporal.Now` in PURE |
