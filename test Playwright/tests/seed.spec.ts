// spec: spec/test.plan.md

import { test, expect } from '@playwright/test';

test.describe('Test Group', () => {
  // Provides a minimal page seed for manual test setup and test generation.
  test('seed', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Awesome Pizza - Order Online');
  });
});
