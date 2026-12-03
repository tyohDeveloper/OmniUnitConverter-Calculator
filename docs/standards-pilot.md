# Standards pilot: draft 1.2.0.0

Status: closed 2026-12-03, when the owner approved release 1.2.0.0 and ended the hub pilot early; this application then adopted 1.2.0.0. Owner: David Hoyt.

This application is a pilot application for draft engineering standards 1.2.0.0, under the hub's [pilot plan](https://github.com/tyohDeveloper/engineering-standards/blob/1353c7866b27b5fad8e3b4b14fe7a7684e3a35e3/docs/pilots/1.2.0.0-pilot.md) (decision D10). The pilot tests the draft rules; it does not make them binding here.

## Pinned draft

| Field | Value |
|---|---|
| Hub branch | `proposal/language-and-environment-scope` |
| Pinned commit | [`1353c7866b27b5fad8e3b4b14fe7a7684e3a35e3`](https://github.com/tyohDeveloper/engineering-standards/tree/1353c7866b27b5fad8e3b4b14fe7a7684e3a35e3) |
| Approved policy kept | `1.0.1.0` in `STANDARDS-ADOPTION.json` (unchanged; the hub validator accepts only approved releases) |

The pinned commit includes the revision of decision D3b ([hub PR #31](https://github.com/tyohDeveloper/engineering-standards/pull/31)). Earlier pin: `b3a158d` (2026-12-03), before that revision.

## Exclusions check

None of the pilot exclusions applies to this application: `state` is `none`, `packaging` is `single-file`, there is no first-party C or C++ and no Python package, and it has no session store.

## Rules tried

Each item lands in its own pull request, linked here when opened. With an empty PT-1 list and one binding, PT-3 fixtures and PT-8 counterparts are not owed, and the Zod schemas are outside PT-2's mandatory scope.

| Rule | Change in this application | Pull request |
|---|---|---|
| PT-1 | Portability section in `docs/CODING-STANDARDS.md` declaring an empty PT-1 list: a TypeScript application delivered as one HTML5 file, not networked, with no backend, for any OS with a modern browser; no port is planned (D3b, revised 2026-12-03) | #27 |
| PT-5 | Value-semantics declaration: numbers, text normalization, ordering, time | #27 |
| C-25, C-27 | Application-local checks declared in `checks[]`, or recorded manual review, before each pilot change merges | — |
| AX-7 | axe-core check in the Playwright e2e job, with a committed baseline named by `docs/EXCEPTIONS.md` | — |
| AX-8 | Browser and screen-reader pairs for the supported OSes listed in the README | — |

Accessibility fixes found by the app check (AX-2 button names, AX-4 reduced motion, WCAG 2.5.8 target size) are application work under the approved policy and are tracked separately.

## Controls

- PT-1 scope: naming a component later makes PT-2, PT-3 and PT-8 apply to it from that change.
- Before each pilot change merges, C-25 and C-27 are checked by the commands declared in `checks[]` or by recorded manual review.
- Each finding about the draft is filed in the hub repository with the label `pilot-1.2.0.0` and the rule ID.

## Exit

The pilot ends at the hub's post-pilot review or on 2027-01-31, whichever comes first. A data-loss or authorization incident stops it at once and returns this application to its approved policy alone.
