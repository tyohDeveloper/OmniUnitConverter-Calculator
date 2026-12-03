import { test, expect } from '@playwright/test';

// AX-3 (engineering-standards views-and-accessibility): the calculator mode
// switch is a button that works from the keyboard, and focus moves to the
// other mode's switch so keyboard users keep their place (issue #33).
test.describe('calculator mode switch from the keyboard', () => {
  test('Enter and Space switch between RPN and simple, keeping focus on the switch', async ({ page }) => {
    await page.goto('/');
    const toSimple = page.getByTestId('button-switch-to-simple');
    await expect(toSimple).toHaveRole('button');

    await toSimple.focus();
    await page.keyboard.press('Enter');
    const toRpn = page.getByTestId('button-switch-to-rpn');
    await expect(toRpn).toBeVisible();
    await expect(toRpn).toHaveRole('button');
    await expect(toRpn).toBeFocused();

    await page.keyboard.press('Space');
    await expect(page.getByTestId('button-switch-to-simple')).toBeFocused();
  });
});
