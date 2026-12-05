import { test, expect } from '@playwright/test';

// #64 (AX-2): Firefox exposes the Radix select viewport as a section, so
// Orca announced "List with 1 item". The listbox owns its options and
// groups through aria-owns, so each one is a direct child in the
// accessibility tree.
for (const testid of ['select-from-unit', 'select-precision', 'select-language']) {
  test(`${testid}: the listbox owns every option or group in its viewport`, async ({ page }) => {
    await page.goto('/');
    await page.getByTestId(testid).click();
    const listbox = page.getByRole('listbox');
    await expect(listbox).toBeVisible();
    const result = await listbox.evaluate((el) => {
      const viewport = el.querySelector('[data-radix-select-viewport]');
      const children = Array.from(viewport?.children ?? [])
        .filter((c) => ['option', 'group'].includes(c.getAttribute('role') ?? ''));
      const owned = (el.getAttribute('aria-owns') ?? '').split(' ').filter(Boolean);
      return {
        owned,
        childIds: children.map((c) => c.id),
        resolved: owned.every((id) => el.ownerDocument.getElementById(id) !== null),
      };
    });
    expect(result.childIds.length).toBeGreaterThan(1);
    expect(result.owned).toEqual(result.childIds);
    expect(result.resolved).toBe(true);
  });
}
