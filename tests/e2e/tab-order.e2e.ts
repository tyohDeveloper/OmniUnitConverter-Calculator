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
});
