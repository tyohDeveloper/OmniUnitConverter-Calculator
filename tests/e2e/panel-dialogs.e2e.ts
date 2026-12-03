import { test, expect } from '@playwright/test';

// AX-2, AX-3 (engineering-standards views-and-accessibility): the help and
// sources panels are modal dialogs. They open from the keyboard, take focus,
// keep Tab inside, close with Escape, and return focus to the opener (#33).
for (const id of ['help', 'sources']) {
  test.describe(`${id} panel`, () => {
    test('is a named modal dialog that keeps focus and closes with Escape', async ({ page }) => {
      await page.goto('/');
      const opener = page.getByTestId(`button-open-${id}`);
      await opener.focus();
      await page.keyboard.press('Enter');

      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await expect(dialog).toHaveAccessibleName(/\S/);
      await expect(page.getByTestId(`button-close-${id}`)).toBeFocused();

      for (let i = 0; i < 15; i += 1) {
        await page.keyboard.press('Tab');
        const inside = await page.evaluate(() => {
          const active = document.activeElement;
          return active === document.body || !!active?.closest('dialog');
        });
        expect(inside, `Tab ${i + 1} left the dialog`).toBe(true);
      }

      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      await expect(opener).toBeFocused();
    });

    test('closes from the close button and from a click outside the panel', async ({ page }) => {
      await page.goto('/');
      await page.getByTestId(`button-open-${id}`).click();
      await page.getByTestId(`button-close-${id}`).click();
      await expect(page.getByRole('dialog')).toHaveCount(0);

      await page.getByTestId(`button-open-${id}`).click();
      await page.getByTestId(`backdrop-${id}`).click({ position: { x: 5, y: 5 } });
      await expect(page.getByRole('dialog')).toHaveCount(0);
    });
  });
}
