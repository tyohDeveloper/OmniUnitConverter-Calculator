import { test, expect, type Page } from '@playwright/test';

// AX-3 (engineering-standards views-and-accessibility): every function is
// reachable by Tab in a forward order, and hidden panes are out of the order
// (issue #43). Tab must not be pulled back to the converter input.
const MAX_TABS = 200;

async function focused(page: Page): Promise<{ id: string; hidden: boolean }> {
  return page.evaluate(() => {
    const el = document.activeElement;
    return {
      id: el?.closest('[data-testid]')?.getAttribute('data-testid') ?? el?.tagName ?? '',
      // The inactive pane is faded out with opacity-0 (ConverterPane, DirectPane).
      hidden: !!el?.closest('.opacity-0'),
    };
  });
}

test.describe('Tab order', () => {
  test('Tab from page load reaches the calculator mode switch without returning to the input', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('input-value').focus();
    const seen: string[] = [];
    let reached = false;
    for (let i = 0; i < MAX_TABS && !reached; i += 1) {
      await page.keyboard.press('Tab');
      // Allow a delayed refocus (the old onBlur used a 100 ms timer) to land.
      await page.waitForTimeout(150);
      const { id, hidden } = await focused(page);
      seen.push(id);
      expect(id, `Tab ${i + 1} returned to input-value; path: ${seen.join(' > ')}`).not.toBe('input-value');
      expect(hidden, `Tab ${i + 1} reached ${id} in the hidden pane`).toBe(false);
      reached = id === 'button-switch-to-simple';
    }
    expect(reached, `mode switch not reached in ${MAX_TABS} Tabs; path: ${seen.join(' > ')}`).toBe(true);
  });

  test('while the custom pane is shown, the converter pane is out of the Tab order', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('tab-custom').click();
    const converterInert = await page.getByTestId('input-value').evaluate((el) => !!el.closest('[inert]'));
    expect(converterInert).toBe(true);
    const customInert = await page.getByTestId('custom-input-value').evaluate((el) => !!el.closest('[inert]'));
    expect(customInert).toBe(false);
  });

  // AX-8 finding F-9 (#56): a select keeps focus after a choice or Escape.
  for (const testid of ['select-from-unit', 'select-precision', 'select-language']) {
    test(`${testid} keeps focus after a choice and after Escape`, async ({ page }) => {
      await page.goto('/');
      const trigger = page.getByTestId(testid);
      await trigger.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('listbox')).toBeVisible();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(250);
      await expect(trigger).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('listbox')).toBeVisible();
      await page.keyboard.press('Escape');
      await page.waitForTimeout(250);
      await expect(trigger).toBeFocused();
    });
  }

  // #65: the converter's Copy button keeps focus after copying.
  test('the converter Copy button keeps focus after a copy', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('input-value').fill('1');
    const copy = page.getByTestId('button-copy-result');
    await copy.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(250);
    await expect(copy).toBeFocused();
  });

  // AX-8 finding F-4 (#56): the skip link passes the category list.
  test('the skip link reaches the converter tabs in one Tab', async ({ page }) => {
    await page.goto('/');
    await page.locator('a.skip-link').focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('tab-converter')).toBeFocused();
  });
});
