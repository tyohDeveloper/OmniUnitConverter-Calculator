import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// AX-7 (engineering-standards 1.2.0.0): axe-core runs on every tab; any violation
// not listed in the committed baseline fails, a listed violation that no longer
// occurs fails until it is removed, and an entry past its expiry fails (C-27).
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const TABS = ['tab-converter', 'tab-custom', 'tab-rpn'];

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

for (const tab of TABS) {
  test(`axe-core: no violations outside the baseline on ${tab}`, async ({ page }) => {
    await page.goto('/');
    await page.getByTestId(tab).click();
    const result = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    const found = result.violations.flatMap((v) => v.nodes.map((n) => key(tab, v.id, n.target.join(' '))));
    const listed = baseline.entries.filter((e) => e.tab === tab).map((e) => key(e.tab, e.rule, e.target));
    expect(found.filter((f) => !listed.includes(f)), 'new violations').toEqual([]);
    expect(listed.filter((l) => !found.includes(l)), 'fixed violations still in the baseline').toEqual([]);
  });
}
