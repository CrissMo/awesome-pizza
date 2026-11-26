// spec: spec/test.plan.md

import { test, expect } from '@playwright/test';

test.describe('Test Plan Location Note', () => {
  // Verifies the app root is available when the plan is used for test setup.
  test('loads the app from the plan', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Awesome Pizza - Order Online');
  });
});
