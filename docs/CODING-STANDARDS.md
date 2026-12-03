# Adopted Coding Standards

> **Source of truth.** `tyohDeveloper/engineering-standards`, release `1.0.1.0` (tag `standards-1.0.1.0`, commit `bb876dd97747e1940aa41ea480eac85044b737aa`). If this copy and the tagged release disagree, the release wins. Do not amend this file to propose a standards change; open a proposal in the hub.

Adoption record: [`STANDARDS-ADOPTION.json`](../STANDARDS-ADOPTION.json). Exceptions: [`EXCEPTIONS.md`](EXCEPTIONS.md). Predecessor policy (v2.2 portable edition, superseded): [`standards/portable-v2.2.md`](standards/portable-v2.2.md), retained unchanged for history.

## Retrieval step

The complete applicable policy is the following documents at tag `standards-1.0.0.0`. Agents and reviewers load them from the hub; this repository does not carry a copy.

| Document | Governs here |
|---|---|
| `standards/coding-core.md` | Core rules C-1 to C-49 (1.0.1.0: C-43 clarified, C-19 runner pinning); language class `application` |
| `standards/bindings/typescript.md` | How each rule is checked in TypeScript; TS-1 to TS-7 |
| `standards/profiles.md` | Delivery profile rules (§3.1 single-file, §3.7 localization) |
| `standards/artifact-contract.md` | Single-file artifact shape and verification |
| `standards/architecture.md` | Role model (VIEW, CONTROLLER, STATE, PURE, DATA, PLATFORM, MODEL, REMOTE) |
| `reviews/architecture-review.md`, `reviews/standards-compliance-review.md` | Review procedures |

## Application mapping

Delivery profile (declared in the adoption record): `state = none`, `packaging = single-file`, `store = none`, `identity = none`, `network = none`, `compute = interactive`; localization `scope = [language, numeric]`, `mode = dynamic`, domains `ui` and `units`, twelve locales. No platform ports. Binding: `typescript:application`.

Role mapping (responsibility-named directories; roles are not directory names):

| Role | Paths |
|---|---|
| VIEW | `client/src/features/**/*.tsx`, `client/src/components/**/*.tsx` |
| CONTROLLER | `client/src/components/unit-converter/hooks/**`, `client/src/components/unit-converter/context/**` (providers wiring hooks and dispatch; remapped from STATE 2026-10-30, E-11), `client/src/features/unit-converter/app/**` |
| STATE | `client/src/components/unit-converter/state/**` (reducers, state shape, selectors) |
| PURE | `client/src/lib/**` |
| PURE-CORE | `client/src/lib/calculator/**`, `client/src/lib/units/**` |
| DATA | `client/src/data/**` (conversion categories, `localization/ui/*.json`, `localization/units/*.json`) |
| PLATFORM-PURE | unmapped; `Intl` formatting in `client/src/lib/formatting.ts` takes the locale as a parameter, which 1.0.1.0 C-43 accepts |
| PLATFORM-AMBIENT, MODEL, REMOTE | unmapped (no ports in this profile) |

Translation domains (C-36): `ui` (interface strings) and `units` (entity display names). Adding a domain amends the adoption record first.

## Enforcement matrix

Commands are the repository's actual scripts. "Automated" runs in CI through `npm run build` and the e2e job; "manual-review" is checked in architecture and compliance reviews until the listed exception closes.

| Core rule | Mechanism | Command | Enforcement |
|---|---|---|---|
| C-19 gating | Composed build fails on first stage | `npm run build` | automated |
| C-11 function length ≤ 20 | ESLint `max-lines-per-function` on `client/src/**/*.ts` | `npm run lint` | automated |
| C-12 role file limits | ESLint `max-lines`: `lib/**` 100, hooks and state 150, `*.tsx` 250 | `npm run lint` | automated |
| C-6, TS-7 one export, no barrels, responsibility names | `omniunit/no-reexport`, `omniunit/no-shape-named-file` | `npm run lint` | automated |
| C-2 import direction | `no-restricted-imports` per role in `eslint.config.js` | `npm run lint` | automated |
| C-3 no ambient effects in PURE | `no-restricted-syntax` for `client/src/lib/**` | `npm run lint` | automated |
| C-14, C-15 data external, schema-validated | json-integrity suite, unit catalog contract, Zod at load | `npm run test:run` | automated |
| C-16a zero-indexing | convention | | manual-review |
| C-18 stable test IDs | `tests/testids-unique.test.ts`, `scripts/testid-manifest.json`, verifier assertion | `npm run test:run`, `npm run verify:build` | automated |
| C-20 dead code | `knip` (files, exports, types, dependencies); dead-key guard for JSON | `npm run lint:dead` | automated |
| C-21 size budget | `scripts/verify-build.mjs` gzip ≤ baseline × 1.05 | `npm run verify:build` | automated |
| C-24 dependency policy | review | | manual-review |
| C-26 license inventory | `THIRD_PARTY_LICENSES.md` via license-checker; fails on GPL/AGPL/LGPL-3.0 | `npm run licenses:check` | automated |
| C-27 exceptions | `docs/EXCEPTIONS.md` | | manual-review |
| C-31 no secrets | `secretlint` recommended preset | `npm run lint:secrets` | automated |
| C-32 to C-35 fallback chain, all-files change, delta-only variants, shape-identical keys | json-integrity suite | `npm run test:run` | automated |
| C-38 global display-name uniqueness | cross-file consistency test | `npm run test:run` | automated |
| C-39 dead-key guard | json-integrity "orphaned en.json key" test with allowlist | `npm run test:run` | automated |
| C-40 build-time pruning | `scripts/vite-plugin-prune-translations.ts`; verifier | `npm run build:bundle`, `npm run verify:build` | automated |
| C-41 RTL | unit tests on compound ordering; no e2e RTL scenario | | manual-review (E-7) |
| C-42, C-43 numeral preference, formatting layer | `tests/formatting.test.ts`, `tests/regional-counting-suffix.test.ts` | `npm run test:run` | automated |
| C-45 to C-48 registry, proven-equal, markers, ordering | `tests/conversion-functions.test.ts`, `tests/duplicateSymbolOrdering.test.ts`, catalog contract | `npm run test:run` | automated |
| C-49 source citation | `tests/sources.test.ts`; sources view | `npm run test:run` | automated + review |
| Artifact contract §1–§5 | `scripts/minify-artifact.mjs`, `scripts/verify-build.mjs` | `npm run minify:artifact && npm run verify:build` | automated |
| C-22, C-23 tests, determinism | Vitest, Playwright | `npm run test:run`, `npm run test:e2e` | automated |

## Extensions

Application-level conventions that are not hub rules and stay here:

- Notation in reference text (predecessor §15.13): `⋅` for multiplication, Unicode superscripts only for single-character exponents, caret form for fractional exponents, `×` reserved for physical dimensions. Rationale in `.agents/memory/sources-notation-conventions.md`.
- `data-testid` grammar `{role}-{area}-{name}` and the manifest's required/dynamic sets (`scripts/testid-manifest.json`).
- Dead-key allowlist entries and the Thai source-citation blocker, recorded in `.agents/memory/`.

## Portability and value semantics (draft 1.2.0.0 pilot)

Pilot declaration under draft rules PT-1 and PT-5 (hub commit `1353c78`; see [`standards-pilot.md`](standards-pilot.md)). It does not change the adopted 1.0.1.0 policy above.

### Portable components (PT-1)

None. OmniUnit is a TypeScript application delivered as one HTML5 file that runs in any modern browser on any OS, with no network connection and no backend. Its only references outside the file are links the user may follow: standards of record, fallback references such as Wikipedia, the MIT license and the GitHub source. Conversion to another language is not planned (hub decision D3b, revised 2026-12-03). One binding: `typescript:application`.

Consequences: no PT-3 fixtures and no PT-8 counterparts are owed, and the Zod schemas in `client/src/lib/units` are outside PT-2's mandatory scope, so they are not migration items. Naming a component here later brings PT-2, PT-3 and PT-8 to it in the same change.

### Value semantics (PT-5)

There is no stored data and no export, so these cover values crossing PURE boundaries and the bundled DATA files.

| Area | Declaration |
|---|---|
| Numbers | JavaScript `number`, IEEE 754 binary64, everywhere; no integer, `BigInt` or decimal type. Integers are exact within ±2^53. `fixPrecision` returns non-finite values unchanged. |
| Rounding | Displayed values and the RPN `rnd` operation round half to even at the requested decimal places, treating a scaled value within 1e-10 of a half as a half (`roundToNearestEven` in `lib/formatting.ts`, `applyRoundOp` in `lib/calculator/rpnOps/roundingOps.ts`). `trunc`, `floor` and `ceil` do as named. Intermediate cleanup keeps 17 significant digits (`fixPrecision`); re-expression keeps 15 (`reexpressRpnEntry`). |
| Text | UTF-8 in the artifact and DATA JSON. No Unicode normalization is applied: symbols and input are compared as given. Locale-sensitive formatting goes through `lib/formatting.ts` with the locale passed in (C-43). |
| Ordering | Zero-indexing (C-16a). Duplicate-symbol order follows C-48 (`tests/duplicateSymbolOrdering.test.ts`). Internal key sorts use `localeCompare` without a locale argument at five call sites in four files, so they follow the browser's default locale; tracked in [issue #25](https://github.com/tyohDeveloper/OmniUnitConverter-Calculator/issues/25). |
| Time | `Temporal` through `temporal-polyfill`; IANA time zones, with an abbreviation table first (`parseTimeWithZone`). Date conversions use `PlainDate`; conversion to a JavaScript `Date` goes through UTC. Times exist only as input and output of a session. |
| Identifiers | No UUIDs or generated identifiers. |

## Exceptions

See [`EXCEPTIONS.md`](EXCEPTIONS.md). Each entry names the core rule, the gap, the owner and a review date.
