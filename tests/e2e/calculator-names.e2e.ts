import { test, expect } from '@playwright/test';

// AX-2 (#57, AX-8 findings F-10 and F-12): calculator registers and fields
// are named with their values, empty fields stay reachable, and stack
// changes are announced.
test.describe('calculator names and announcements', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('RPN registers say their values, and operations announce X', async ({ page }) => {
    const region = page.getByTestId('text-live-announcer');
    await page.getByTestId('tab-rpn').click();
    const x = page.getByTestId('rpn-x-input');
    await expect(x).toHaveAccessibleName('X');

    await x.fill('3');
    await x.press('Enter');
    await expect(region).toHaveText('X: 3');
    await page.getByTestId('button-rpn-enter').click();
    await expect(page.getByTestId('rpn-field-y')).toHaveAccessibleName('Y: 3');
    await expect(page.getByTestId('rpn-field-s2')).toHaveAccessibleName('Z: empty');

    await x.fill('4');
    await x.press('Enter');
    await page.getByTestId('button-rpn-add').click();
    await expect(page.getByTestId('text-rpn-x-value')).toHaveCount(0);
    await expect(region).toHaveText('X: 7');
  });

  test('the X register button names its value when not editing', async ({ page }) => {
    const xField = page.getByTestId('rpn-x-field');
    await expect(xField).toHaveAccessibleName(/^X: /);
    await expect(xField).toHaveAccessibleDescription('Edit X register');
  });

  test('empty simple-calculator fields are focusable and say how to fill them', async ({ page }) => {
    await page.getByTestId('button-switch-to-simple').click();
    const f1 = page.getByTestId('calc-field-1');
    await expect(f1).toHaveAccessibleName('Field 1: empty');
    await expect(f1).toHaveAccessibleDescription('Copy a converter result to fill this field');
    await expect(f1).toHaveAttribute('aria-disabled', 'true');
    await f1.focus();
    await expect(f1).toBeFocused();
    await expect(page.getByTestId('calc-result')).toHaveAccessibleName('Result: empty');

    await page.getByTestId('input-value').fill('5');
    await page.getByRole('button', { name: 'Copy', exact: true }).first().click();
    await expect(f1).toHaveAccessibleName('Field 1: 5 m');
    await expect(f1).not.toHaveAttribute('aria-disabled');
  });
});
