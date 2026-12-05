import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

// AX-6 (engineering-standards views-and-accessibility) and C-32: accessible
// names follow the selected language. Under `ar`, no aria-label may stay as
// its English text (E-20). Checked on the main view and in both dialogs.
const VIEWS: { name: string; open?: (page: Page) => Promise<void> }[] = [
  { name: 'main view' },
  { name: 'help dialog', open: (page) => page.getByTestId('button-open-help').click() },
  { name: 'sources dialog', open: (page) => page.getByTestId('button-open-sources').click() },
];

async function ariaLabels(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll('[aria-label]'))
      .filter((el) => !el.closest('[inert]'))
      .map((el) => el.getAttribute('aria-label') ?? ''),
  );
}

async function selectLanguage(page: Page, code: string): Promise<void> {
  await page.getByTestId('select-language').click();
  await page.getByRole('option', { name: code, exact: true }).click();
}

// A label "stays English" if it is unchanged from `en` and has a Latin word
// (two or more letters); symbols and numbers alone are not English text.
const hasLatinWord = (s: string) => /[A-Za-z]{2,}/.test(s);

for (const view of VIEWS) {
  test(`no aria-label stays English under ar: ${view.name}`, async ({ page }) => {
    await page.goto('/');
    await view.open?.(page);
    const english = new Set((await ariaLabels(page)).filter(hasLatinWord));
    expect(english.size, 'the en view has English aria-labels to compare').toBeGreaterThan(0);

    await page.keyboard.press('Escape');
    await selectLanguage(page, 'ar');
    await expect(page.getByText('الطول', { exact: true }).first()).toBeVisible();
    await view.open?.(page);
    const unchanged = (await ariaLabels(page)).filter((label) => english.has(label));
    expect(unchanged, `aria-labels still English under ar in the ${view.name}`).toEqual([]);
  });
}

// #66 (AX-2, WCAG 2.5.3): each operator's accessible name is its visible
// symbol followed by a translated description, in every full locale.
const UI_DIR = path.join(process.cwd(), 'client/src/data/localization/ui');
const FULL_LOCALES = ['en', 'ar', 'de', 'es', 'fr', 'it', 'ja', 'ko', 'pt', 'ru', 'zh'];
const RPN_OPS = [
  { testid: 'button-rpn-mul', symbol: '×ᵤ', key: 'op-name-multiply-units', shiftSymbol: '×', shiftKey: 'op-name-multiply-keep-x' },
  { testid: 'button-rpn-div', symbol: '÷ᵤ', key: 'op-name-divide-units', shiftSymbol: '÷', shiftKey: 'op-name-divide-keep-x' },
  { testid: 'button-rpn-add', symbol: '+ᵤ', key: 'op-name-add-units', shiftSymbol: '+', shiftKey: 'op-name-add-keep-x' },
  { testid: 'button-rpn-sub', symbol: '−ᵤ', key: 'op-name-subtract-units', shiftSymbol: '−', shiftKey: 'op-name-subtract-keep-x' },
];
const SIMPLE_OPS = [
  { name: 'multiply', symbol: '×' }, { name: 'divide', symbol: '/' },
  { name: 'add', symbol: '+' }, { name: 'subtract', symbol: '−' },
];

for (const code of FULL_LOCALES) {
  test(`operator buttons are named by symbol and translated description: ${code}`, async ({ page }) => {
    const ui = JSON.parse(fs.readFileSync(path.join(UI_DIR, `${code}.json`), 'utf8')) as Record<string, string>;
    await page.goto('/');
    if (code !== 'en') await selectLanguage(page, code);
    for (const op of RPN_OPS) {
      await expect(page.getByTestId(op.testid)).toHaveAccessibleName(`${op.symbol} ${ui[op.key]}`);
    }
    await expect(page.getByTestId('button-rpn-square')).toHaveAccessibleName(`x²ᵤ ${ui['op-name-square-units']}`);
    await page.getByTestId('button-shift').click();
    for (const op of RPN_OPS) {
      await expect(page.getByTestId(op.testid)).toHaveAccessibleName(`${op.shiftSymbol} ${ui[op.shiftKey]}`);
    }
    await expect(page.getByTestId('button-rpn-sqrt')).toHaveAccessibleName(`√ᵤ ${ui['op-name-sqrt-units']}`);
    await page.getByTestId('button-switch-to-simple').click();
    for (const row of ['op1', 'op2']) {
      for (const op of SIMPLE_OPS) {
        await expect(page.getByTestId(`button-${row}-${op.name}`)).toHaveAccessibleName(`${op.symbol} ${ui[`op-name-${op.name}`]}`);
      }
    }
  });
}
