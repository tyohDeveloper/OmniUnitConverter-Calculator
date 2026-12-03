# OmniUnit — Universal Unit Converter

OmniUnit is a universal conversion tool with a unit-aware calculator. It supports lots of units — everything you want, and a bunch of stuff you've never heard of. It is SI-focused; all values are stored internally as SI base unit expressions. You can do a simple conversion or paste in a full expression: copy "127.2342 J⋅s⁻¹" from a paper and paste it into the calculator — it will work. Type "7yd" and it parses that too. Units are organized into SI areas to reduce confusion. Power has power-related units: Watts, BTU, etc. No scrolling through thousands of units to find the one you want. Archaic and local units are also supported, but separately. You want tatami to m²? It's got you covered.

It's localized for about a dozen languages and supports the most common number formats worldwide. You don't need to understand English to use it. It defaults to English number formats and the en locale. So you need to get at least that far into the app; otherwise, it's not readable.

The app has four main panes, only two of which are visible at the same time. The default top is the unit conversion. The bottom pane is an RPN unit-aware calculator. You can paste or type in just about anything, and it will work. The conversions for the output of the calculators are limited to SI base and derived units. To convert further, bring the result back to the conversion pane.

There are two additional panes. You can swap out the conversion pane for a build-your-own unit. You can paste in just about anything (like the calculator), and it will reduce that to a base SI expression. You can take it from there. There's also a very simple calculator that will handle most unit arithmetic if you don't like RPN calculators.

The app is a single, standalone .html file. It references no other files and has no links. You can bring it anywhere you have a browser, and it will work. No network or packaging needed. I've also provided a GitHub repository with the project. It's a bog-standard TypeScript/React project. I built it on Replit, but that's not required. You're free to use the .html file or the source code any way you want.

> This is the only hyperlink or external reference in the .html distribution. You can click on it or not. It's not part of the app.

GitHub: <https://github.com/tyohDeveloper/OmniUnitConverter-Calculator>

Use it offline: download `index.html` from the latest [release](https://github.com/tyohDeveloper/OmniUnitConverter-Calculator/releases) and open it from disk.

> Note: I used an AI assistant to build most of this. It has been tested and includes unit tests. To the best of my knowledge the conversions are correct, but your mileage may vary.

---

## Accessibility

Target: WCAG 2.2 Level AA (engineering-standards AX-1).

- Automated: axe-core runs in CI on every tab and on the help panel, the sources panel and the simple calculator pane (`tests/e2e/accessibility.e2e.ts`). Known violations are listed in a baseline with an owner and review date: small category buttons (WCAG 2.5.8, exception E-12) and buttons whose accessible name does not contain their visible text (WCAG 2.5.3, E-13). Colour contrast is partly checked automatically. Animation follows the system reduced-motion setting.
- Screen readers (AX-8): the supported pairs are Safari with VoiceOver on macOS and iOS, Chrome with NVDA on Windows, Chrome with TalkBack on Android, and Firefox with Orca on Linux. Passes are recorded from the checklist in `docs/accessibility/screen-reader-pass.md`, one receipt per release tier in `docs/accessibility/passes/`. No full pass has been recorded yet; the first precedes the next major release. A partial pass of Firefox with Orca on Linux (`passes/11909e1-p5-partial.md`) failed with 12 findings. Ten are fixed; F-6 is fixed except that option lists announce one item, and F-11 (the voice used for Arabic) is deferred.
- Known gaps: design tokens are not yet a single token file (E-14).

## License

Copyright © 2025 David Hoyt. MIT License — Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files, to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.

---

## For Developers

### Tech Stack

- **Framework**: React 19 + TypeScript, built with Vite
- **UI**: shadcn/ui (Radix UI) + Tailwind CSS v4
- **Routing**: Wouter
- **Output**: `vite-plugin-singlefile` produces a single self-contained `index.html`

### Build

```bash
npm install
npm run build
# Output: dist/public/index.html
```

### Development

```bash
npm run dev
```

### Testing

```bash
npm test        # Vitest unit tests
npm run e2e     # Playwright end-to-end tests
```

## Coding & architecture standards

All code in this repository follows **[`tyohDeveloper/engineering-standards` release 1.3.0.0](https://github.com/tyohDeveloper/engineering-standards/tree/standards-1.3.0.0)**, adopted through [`docs/CODING-STANDARDS.md`](docs/CODING-STANDARDS.md) (role mapping, enforcement matrix, exceptions) and [`STANDARDS-ADOPTION.json`](STANDARDS-ADOPTION.json). Agents read [`AGENTS.md`](AGENTS.md).

The predecessor v2.2 portable edition is retained unchanged at `docs/standards/portable-v2.2.md`; the wiki pages it cited are superseded pointers.
