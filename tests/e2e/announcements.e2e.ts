import { test, expect } from '@playwright/test';

// AX-2 (#54): results and actions are announced through one polite live
// region, after the visible value settles (AX-8 finding F-5: Orca dropped a
// status update that changed together with the visible result).
test.describe('live announcements', () => {
  test('one live region, and a typed value is announced once it settles', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[aria-live]')).toHaveCount(1);
    const region = page.getByTestId('text-live-announcer');
    await expect(region).toHaveAttribute('aria-live', 'polite');
    // Not role="status": Orca 50 does not read status-bar text it is not focused on.
    await expect(region).not.toHaveAttribute('role', 'status');

    // The default result on load is not announced.
    await page.waitForTimeout(1200);
    await expect(region).toHaveText('');

    const input = page.getByTestId('input-value');
    await input.fill('');
    await input.pressSequentially('2.5', { delay: 50 });
    await expect(page.getByTestId('display-result')).toHaveText(/2\.5/);
    // Not yet: the region waits for the input to settle.
    await expect(region).toHaveText('');
    await expect(region).toHaveText(/^Result: 2\.5 m, Metre$/, { timeout: 3000 });
  });

  test('swap is announced, and the message follows the language', async ({ page }) => {
    await page.goto('/');
    const region = page.getByTestId('text-live-announcer');
    await page.getByTestId('button-swap').click();
    await expect(region).toHaveText(/Units swapped|Result:/);

    await page.getByTestId('select-language').click();
    await page.getByRole('option', { name: 'ar', exact: true }).click();
    await page.getByTestId('button-swap').click();
    await expect(region).toHaveText(/تم تبديل الوحدات|النتيجة/);
  });
});
