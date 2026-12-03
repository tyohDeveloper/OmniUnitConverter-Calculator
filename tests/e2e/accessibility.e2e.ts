import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// AX-7 (engineering-standards 1.2.2.0): axe-core runs on every view and on each
// state reachable from it (the help and sources panels, the simple calculator
// pane), not only the initial page. Any violation not listed in the committed
// baseline fails, a listed violation that no longer occurs fails until it is
// removed, and an entry past its expiry fails (C-27).
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
type Page = import('@playwright/test').Page;
// Each view is opened from a fresh page load; `tab` in the baseline names the view.
// A tab is scanned whole. A panel or pane reachable from it is scanned within its
// own container, since the rest of the page is the tab's scan.
type View = { open: (page: Page) => Promise<unknown>; scope?: string };
const VIEWS: Record<string, View> = {
  'tab-converter': { open: (page) => page.getByTestId('tab-converter').click() },
  'tab-custom': { open: (page) => page.getByTestId('tab-custom').click() },
  'tab-rpn': { open: (page) => page.getByTestId('tab-rpn').click() },
  'panel-help': { open: (page) => page.getByTestId('button-open-help').click(), scope: '[data-testid="panel-help"]' },
  'panel-sources': { open: (page) => page.getByTestId('button-open-sources').click(), scope: '[data-testid="panel-sources"]' },
  'pane-simple': { open: (page) => page.getByTestId('button-switch-to-simple').click(), scope: '[data-testid="panel-calculator"]' },
};

type Entry = { tab: string; rule: string; target: string; owner: string; expires: string; reason: string };
type Baseline = { schemaVersion: number; checker: { package: string; version: string; axeCore: string }; entries: Entry[] };

const baseline: Baseline = JSON.parse(
  fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'accessibility-baseline.json'), 'utf8'),
);
const key = (tab: string, rule: string, target: string) => `${tab} ${rule} ${target}`;

test('baseline records the installed checker version', () => {
  const version = (pkg: string) =>
    JSON.parse(fs.readFileSync(path.join(process.cwd(), 'node_modules', pkg, 'package.json'), 'utf8')).version;
  expect(version('@axe-core/playwright')).toBe(baseline.checker.version);
  expect(version('axe-core')).toBe(baseline.checker.axeCore);
});

test('baseline entries have an owner and an unexpired review date', () => {
  const today = new Date().toISOString().slice(0, 10);
  for (const e of baseline.entries) {
    expect(e.owner, key(e.tab, e.rule, e.target)).toBeTruthy();
    expect(e.expires >= today, `${key(e.tab, e.rule, e.target)} expired ${e.expires}`).toBe(true);
  }
});

test('every baseline entry names a scanned view', () => {
  for (const e of baseline.entries) expect(Object.keys(VIEWS), key(e.tab, e.rule, e.target)).toContain(e.tab);
});

for (const [tab, view] of Object.entries(VIEWS)) {
  test(`axe-core: no violations outside the baseline on ${tab}`, async ({ page }) => {
    await page.goto('/');
    await view.open(page);
    if (view.scope) await page.locator(view.scope).waitFor();
    const builder = new AxeBuilder({ page }).withTags(TAGS);
    const result = await (view.scope ? builder.include(view.scope) : builder).analyze();
    const found = result.violations.flatMap((v) => v.nodes.map((n) => key(tab, v.id, n.target.join(' '))));
    const listed = baseline.entries.filter((e) => e.tab === tab).map((e) => key(e.tab, e.rule, e.target));
    expect(found.filter((f) => !listed.includes(f)), 'new violations').toEqual([]);
    expect(listed.filter((l) => !found.includes(l)), 'fixed violations still in the baseline').toEqual([]);
  });
}
