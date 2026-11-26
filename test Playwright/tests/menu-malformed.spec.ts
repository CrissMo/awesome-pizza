// spec: spec/test.plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Malformed Menu Data', () => {
  // Verifies malformed menu payloads do not render fabricated cards or produce uncaught errors.
  test('handles empty menu data safely', async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (error) => pageErrors.push(error));

    await page.route('**/api/daily-menu', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true, data: null }),
    }));
    await page.goto('/');

    await expect(page.locator('#menu-container .menu-item')).toHaveCount(0);
    await expect(page).not.toHaveTitle('');
    expect(pageErrors).toHaveLength(0);
  });
});
