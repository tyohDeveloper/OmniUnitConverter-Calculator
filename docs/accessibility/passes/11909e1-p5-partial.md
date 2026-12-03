# AX-8 partial pass (P5 only): OmniUnit 5.2.1.0 at main 11909e1

Part of a full pass. Only pair P5 (Firefox with Orca on Linux) was checked. P1 to P4 are still to do, so this receipt does not meet AX-8 for a release.

- Commit: `11909e1` (main after #52; package version 5.2.1.0 plus unreleased changes)
- Artifact: `npm run build:bundle && npm run minify:artifact`, opened as `file:///…/index.html`
- Date: 2026-12-03
- Tester: Perplexity Computer, for the owner
- Method: keystrokes sent to Firefox with `xdotool`, in Orca's browse and focus modes. What Orca said was read from its `SPEECH OUTPUT` debug lines, not by ear. Every step and its speech are in [`11909e1-p5-partial-transcript.tsv`](11909e1-p5-partial-transcript.tsv).

## Pairs

| Pair | OS and version | Browser and version | Screen reader and version |
|---|---|---|---|
| P1 Safari + VoiceOver, macOS | not checked | | |
| P2 Safari + VoiceOver, iOS | not checked | | |
| P3 Chrome + NVDA, Windows | not checked | | |
| P4 Chrome + TalkBack, Android | not checked | | |
| P5 Firefox + Orca, Linux | Ubuntu 26.04.1 LTS (Xvfb, Openbox, AT-SPI 2.60.4) | Firefox 161.0.1 | Orca 50.3, speech-dispatcher 0.12.1, eSpeak NG 1.52.0 |

## Flows

| # | Flow | P5 |
|---|---|---|
| 1 | Page load: skip link, landmarks, headings | pass with F-2, F-4 |
| 2 | Category | fail (F-3) |
| 3 | Convert | fail (F-1, F-5, F-6) |
| 4 | Swap and copy | fail (F-5, F-7) |
| 5 | Precision and comparison | fail (F-6, F-8, F-9) |
| 6 | Custom unit pane | fail (F-1, F-8) |
| 7 | RPN calculator | fail (F-10) |
| 8 | Simple calculator | fail (F-12); the mode switch passes |
| 9 | Help and sources | pass |
| 10 | Settings: language and number format | pass with F-11 |
| 11 | Smart paste | pass with F-7 |

What passed:
- **Page load (1):** the window title, banner, `h1`, group headings (`h2`) and landmarks are read. The skip link works, and the version is read as "Version 5.2.1.0".
- **Mode switch (8):** it reads "CALCULATOR button", and focus stays on it after switching.
- **Dialogs (9):** both dialogs read their content and the close button, Tab stays inside, and Escape returns focus to the opener.
- **Settings (10):** after switching to `es` and `ar`, the combo boxes read "Idioma", "اللغة" and "تنسيق الأرقام".
- **Smart Paste (11):** it goes through Firefox's paste menu, which Orca announces, and "5 km" fills in 5 kilometres.
- **RPN controls (7):** the SHIFT toggle and the "Keep source units" switch announce their state.

## Findings

| ID | Flow | Problem | Disposition |
|---|---|---|---|
| F-1 | 3, 6 | The From value field and the Custom value field have no accessible name. Orca says only "entry". The visible "FROM" and "VALUE" labels are not associated with the inputs. | fixed: #55 (rechecked with Orca: "FROM entry") |
| F-2 | 1 | The category navigation landmark has no name, while the second one is "Main tabs". | fixed: #55 (rechecked with Orca: "navigation Categories") |
| F-3 | 2 | The selected category is not exposed: no `aria-current` or pressed state. Choosing a category announces nothing, though the view changes. | fixed: #55 (rechecked with Orca: "Length button (Current item)"; choosing Mass says "Result: 1 kg, Kilogram") |
| F-4 | 1, 3 | The skip link targets `main`, which starts with the 76 category buttons, so reaching the converter takes about 80 Tabs. Orca's form-field key reaches it at once. | fixed: #56 (rechecked with Orca: one Tab after the skip link reaches "Converter button (Current page)") |
| F-5 | 3, 4, 11 | The conversion result is never announced. Each change updates the visible result and the `role="status"` region together, and Orca drops the status update as a duplicate ("Ignoring … due to multiple instances in short time"). This happens on a single keystroke too. | fixed: #54 (rechecked with Orca: "Result: 12 m, Metre") |
| F-6 | 3, 5 | The unit, prefix and precision combo boxes say only their name ("Unit combo box"), not the selected value; Where Am I says "Unit". The `aria-label` replaces the visible value. Option lists announce "List with 1 item" whatever their length. | fixed in part: #55 (rechecked with Orca: "Unit m Metre combo box", Where Am I "Unit m Metre"). The item count is still wrong: Firefox exposes the Radix viewport as a section inside the listbox. |
| F-7 | 4, 11 | Swap, the copy buttons and Smart Paste give no spoken result. | fixed: #54 (swap rechecked with Orca: "Units swapped") |
| F-8 | 5, 6 | Toggle buttons do not expose a pressed state: Compare All and the Custom pane's exponent buttons. | fixed: #55 (`aria-pressed`, checked in e2e) |
| F-9 | 5 | Choosing an option, or pressing Escape in any converter select, moves focus to the From field (`refocusInput`), so the user loses their place. | fixed: #56 (rechecked with Orca: Where Am I after a choice and after Escape says "Unit Å Angstrom") |
| F-10 | 7 | The X register reads as "Edit X register button" without its value. Y, Z and T are not read, and pushes and operations (for example 3 ENTER 3 +ᵤ = 6) announce nothing. | fixed: #57 (rechecked with Orca: "X: 3" on Enter, "Y: 3 button" after ENTER, "X: 6" after +ᵤ) |
| F-11 | 10 | After switching to `ar` at runtime, Orca spoke the Arabic labels with the English voice (`lang: en`), although the app sets `<html lang>`. The cause is unconfirmed: Firefox or Orca may not pick up a runtime `lang` change, and the language is not kept across a reload, so a fresh load could not be checked. | deferred (voice, low priority): #58 |
| F-12 | 8 | The simple calculator's operand fields are not exposed and cannot be reached with Tab while empty; values only arrive by copying from the converter. | fixed: #57 (empty fields are focusable `aria-disabled` buttons named "Field 1: empty" with a fill hint; checked in e2e, and the same pattern was read by Orca as "Y: empty button grayed") |

## Result

fail (P5). Four flows pass or pass with findings; seven fail. No pair other than P5 was checked.
