import { test, expect, type Page } from '@playwright/test';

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
