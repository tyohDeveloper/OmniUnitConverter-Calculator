# Standards pilot: draft 1.2.0.0

Status: active from 2026-12-03. Owner: David Hoyt.

This application is a pilot application for draft engineering standards 1.2.0.0, under the hub's [pilot plan](https://github.com/tyohDeveloper/engineering-standards/blob/b3a158de40afe7e5ea6c8171865f042ec8b29557/docs/pilots/1.2.0.0-pilot.md) (decision D10). The pilot tests the draft rules; it does not make them binding here.

## Pinned draft

| Field | Value |
|---|---|
| Hub branch | `proposal/language-and-environment-scope` |
| Pinned commit | [`b3a158de40afe7e5ea6c8171865f042ec8b29557`](https://github.com/tyohDeveloper/engineering-standards/tree/b3a158de40afe7e5ea6c8171865f042ec8b29557) |
| Approved policy kept | `1.0.1.0` in `STANDARDS-ADOPTION.json` (unchanged; the hub validator accepts only approved releases) |

A change of pinned commit is recorded here in its own change.

## Exclusions check

None of the pilot exclusions applies to this application: `state` is `none`, `packaging` is `single-file`, there is no first-party C or C++ and no Python package, and it has no session store.

## Rules tried

Each item lands in its own pull request, linked here when opened.

| Rule | Change in this application | Pull request |
|---|---|---|
| PT-1 | Portability section in `docs/CODING-STANDARDS.md` naming the core (`client/src/lib/calculator`, `client/src/lib/units`, decision D3b) and its likely target languages | — |
| PT-2 | Migration items for the existing Zod schemas (`validateCategoryJson.ts`, `categoryDefaults.ts`) with their conversion triggers (cutover, decision D3) | — |
| PT-5 | Value-semantics declaration: numbers, text normalization, ordering, time | — |
| PT-8 | `DEPENDENCIES.md` entries with counterparts for core libraries, including `temporal-polyfill` | — |
| PT-3 | Shared JSON conformance fixtures for the core's public contract, run in CI (due in this pilot) | — |
| C-25, C-27 | Application-local checks declared in `checks[]`, or recorded manual review, before each pilot change merges | — |
| AX-7 | axe-core check in the Playwright e2e job, with a committed baseline named by `docs/EXCEPTIONS.md` | — |
| AX-8 | Browser and screen-reader pairs for the supported OSes listed in the README | — |

Accessibility fixes found by the app check (AX-2 button names, AX-4 reduced motion, WCAG 2.5.8 target size) are application work under the approved policy and are tracked separately.

## Controls

- PT-2 cutover: new boundaries comply now; existing boundaries convert on their next schema change.
- PT-3 scope: fixtures for PT-1 components only.
- Before each pilot change merges, C-25 and C-27 are checked by the commands declared in `checks[]` or by recorded manual review.
- Each finding about the draft is filed in the hub repository with the label `pilot-1.2.0.0` and the rule ID.

## Exit

The pilot ends at the hub's post-pilot review or on 2027-01-31, whichever comes first. A data-loss or authorization incident stops it at once and returns this application to its approved policy alone.
