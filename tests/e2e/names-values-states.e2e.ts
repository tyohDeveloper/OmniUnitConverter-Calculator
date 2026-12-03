import { test, expect } from '@playwright/test';

// AX-2 (#55, AX-8 findings F-1, F-2, F-3, F-6, F-8): fields are named by
// their labels, selects say their value, and selection and toggle states
// are exposed.
test.describe('names, values and states', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('value fields are named by their visible labels', async ({ page }) => {
    await expect(page.getByTestId('input-value')).toHaveAccessibleName('From');
    await page.getByTestId('tab-custom').click();
    await expect(page.getByTestId('custom-input-value')).toHaveAccessibleName('Value');
  });

  test('select names include the selected value', async ({ page }) => {
    await expect(page.getByTestId('select-from-unit')).toHaveAccessibleName('Unit m Metre');
    await expect(page.getByTestId('select-precision')).toHaveAccessibleName('Precision 4');
    await expect(page.getByTestId('select-language')).toHaveAccessibleName('Language en');
  });

  test('the selected category is current, and the category list is named', async ({ page }) => {
    await expect(page.getByRole('navigation', { name: 'Categories' })).toBeVisible();
    await expect(page.getByTestId('display-category-length')).toHaveAttribute('aria-current', 'true');
    await page.getByTestId('display-category-mass').click();
    await expect(page.getByTestId('display-category-mass')).toHaveAttribute('aria-current', 'true');
    await expect(page.getByTestId('display-category-length')).not.toHaveAttribute('aria-current');
  });

  test('toggle buttons expose their pressed state', async ({ page }) => {
    const compare = page.getByTestId('button-comparison-mode');
    await expect(compare).toHaveAttribute('aria-pressed', 'false');
    await compare.click();
    await expect(compare).toHaveAttribute('aria-pressed', 'true');

    await page.getByTestId('tab-custom').click();
    const m1 = page.getByTestId('custom-exp-m-1');
    await expect(m1).toHaveAttribute('aria-pressed', 'false');
    await m1.click();
    await expect(m1).toHaveAttribute('aria-pressed', 'true');
  });
});
