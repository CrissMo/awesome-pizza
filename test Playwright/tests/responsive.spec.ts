// spec: spec/test.plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Responsive Layout', () => {
  // Verifies the app has no horizontal overflow at a standard desktop viewport.
  test('renders without desktop horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');

    await expect(page.getByRole('heading', { name: '🍕 Awesome Pizza', level: 1 })).toBeVisible();
    await expect(page.locator('#menu-container')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Look Up Order' })).toBeVisible();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow).toBe(false);
  });

  // Verifies the app remains usable without horizontal overflow on a mobile viewport.
  test('renders without mobile horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    await expect(page.getByLabel('Your Name:')).toBeVisible();
    await expect(page.getByLabel('Order ID:')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Look Up Order' })).toBeVisible();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow).toBe(false);
  });
});
