# Screen-reader pass checklist (AX-8)

engineering-standards AX-8: a full pass precedes each major release (a change in the first version component, or the first release on a platform). Other releases that change a view get a smoke test: the changed views and one primary flow on one pair, rotating pairs between releases. Findings are fixed or recorded in `docs/EXCEPTIONS.md` (C-27).

## How to record a pass

1. Copy the template below to `docs/accessibility/passes/<version>-<full|smoke>.md`, for example `passes/6.0.0.0-full.md`.
2. Fill in one column per pair checked. A full pass checks all five pairs and every flow. A smoke test checks the changed views plus one flow on one pair.
3. Mark each cell **pass**, **fail (F-n)** or **n/a**, and describe each failure under Findings.
4. Commit the receipt in the release PR. A release without a receipt for its tier does not meet AX-8.
5. A pass that covers only some pairs is recorded as `passes/<version or commit>-<pairs>-partial.md`, for example `passes/11909e1-p5-partial.md`. It counts toward a full pass only when the other pairs are checked at the same commit.

## Template

```markdown
# AX-8 <full pass | smoke test>: OmniUnit <version>

- Commit: <sha>
- Date: <YYYY-MM-DD>
- Tester: <name>
- Changed views (smoke test only): <list>

## Pairs

| Pair | OS and version | Browser and version | Screen reader and version |
|---|---|---|---|
| P1 Safari + VoiceOver, macOS | | | |
| P2 Safari + VoiceOver, iOS | | | |
| P3 Chrome + NVDA, Windows | | | |
| P4 Chrome + TalkBack, Android | | | |
| P5 Firefox + Orca, Linux | | | |

## Flows

| # | Flow and what to confirm | P1 | P2 | P3 | P4 | P5 |
|---|---|---|---|---|---|---|
| 1 | Page load: title read; skip link moves to main content; landmarks and headings navigable | | | | | |
| 2 | Category: pick a category from the side navigation; group headings and the selected category are announced | | | | | |
| 3 | Convert: enter a value; from/to unit and prefix selects announce name and value; result is announced when it changes (live region) | | | | | |
| 4 | Swap and copy: swap units and copy the result; each button has a name and the outcome is announced or evident | | | | | |
| 5 | Precision and comparison: change output precision; open the comparison mode | | | | | |
| 6 | Custom unit pane: switch to it; enter a value and exponents; the result and physical-quantity label are read | | | | | |
| 7 | RPN calculator: Tab reaches it; push a conversion result, operate on the stack; registers are read with units | | | | | |
| 8 | Simple calculator: switch mode with the mode button; enter and evaluate an expression; switch back | | | | | |
| 9 | Help and sources: open each from the header; read as a named dialog; focus stays inside; Escape closes and focus returns | | | | | |
| 10 | Settings: change language (including `ar`) and number format; names and values are read in the new language | | | | | |
| 11 | Smart paste: paste an expression; the parsed input and any notice are announced | | | | | |

## Findings

| ID | Pair | Flow | Problem | Disposition (fixed in PR / exception E-n) |
|---|---|---|---|---|
| F-1 | | | | |

## Result

<pass | pass with exceptions | fail>
```
