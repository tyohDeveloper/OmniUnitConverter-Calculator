# Changelog

Versions are four-part, `MAJOR.MAJORFIX.MINORFIX.SPELLING`; each part marks a kind of change and
the notes say what the change means. Earlier releases are described in their tag messages.

## [5.3.1.0] — 2026-12-04

Third-part release: accessibility fixes and CI upkeep. No change to conversions, units, calculator
results or number formats.

### Changed

- Operator buttons say their symbol and what they do, in every language: "×ᵤ multiply with
  units", "× multiply, keep x unit", "√ᵤ square root with units", and "× multiply" in the simple
  calculator (#66).
- The converter's Copy button keeps focus after copying (#65).
- Option lists own their options directly, so Firefox reports the real number of items. This
  still needs confirming with Orca (#64).
- CI actions run on Node 24 (#67).

### Known issues

- After switching to Arabic, Orca may read Arabic labels with the English voice (#58, deferred).

## [5.3.0.0] — 2026-12-03

Second-part release: accessibility and keyboard use. No change to conversions, units, calculator
results or number formats.

### Added

- Screen-reader announcements through one polite live region: conversion results once input
  settles, copy, paste and swap outcomes, the RPN X register after each stack change, and simple
  calculator results (#54, #57).
- Help and sources open as modal dialogs (#33).
- A screen-reader pass checklist and a partial pass record for Firefox with Orca on Linux.

### Changed

- Controls say their name and value: unit, prefix and precision selects ("Unit m Metre"), the
  From and Value fields, RPN registers ("X: 6 m") and simple calculator fields ("Field 1: 5 m").
  Empty calculator fields stay reachable and say how to fill them (#55, #57).
- The selected category and toggle buttons (Compare All, exponents) expose their state (#55).
- The calculator mode switch works from the keyboard (#33).
- Focus stays on a select after a choice or Escape, Tab no longer returns to the converter input,
  the hidden pane is out of the Tab order, and the skip link goes past the category list
  (#43, #56).
- Accessible names are translated in every language, including Arabic (E-20).
- Sorting no longer depends on the browser's default locale, and the default date and time come
  from the injected clock (#25, #26).
- Adopted engineering-standards 1.3.0.0; CI on Node 22 and ubuntu-latest; the adoption record is
  checked by the standards validator (#9, #35, #37).

### Known issues

- Option lists announce "List with 1 item" in Firefox with Orca.
- After switching to Arabic, Orca may read Arabic labels with the English voice (#58, deferred).

## [5.2.1.0] — 2026-10-30

Third-part fix. The artifact rendered "404 Page Not Found" when opened from any URL path other
than `/` — a hosted sub-path or `file://` — because a path router guarded the single page.

### Fixed

- The app renders from any path: the router and its not-found page are removed (`wouter`
  dependency dropped); `Home` mounts directly.

## [5.2.0.1] — 2026-10-30

No change to conversions, units, calculator behaviour or localization. Fourth-part release:
build-gate hardening under the adopted engineering standards. Published to the owner's hosted
test site.

### Added

- Build-gate stages: import-direction and ambient-effect lint rules, `lint:dead` (knip),
  `lint:secrets` (secretlint), license inventory check (`THIRD_PARTY_LICENSES.md`).

### Changed

- Adopted `tyohDeveloper/engineering-standards` release 1.0.1.0 (`STANDARDS-ADOPTION.json`,
  `docs/CODING-STANDARDS.md`); exceptions E-1 to E-7 and E-11 closed.
- Removed dead code found by knip: 52 unused UI scaffolds, 6 unused library files, 24 unused
  exports. Test and build tooling moved to devDependencies.
- CI runners pinned to `ubuntu-24.04` (E-10).
