// spec: spec/test.plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Theme and Persistence', () => {
  // Verifies the app switches from light to dark theme and updates the toggle icon.
  test('toggles from light to dark theme', async ({ page }) => {
    await page.goto('/');

    const toggle = page.getByRole('button', { name: 'Toggle dark theme' });
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'dark');

    await toggle.click();

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(toggle).toHaveText('☀️');
  });

  // Verifies the dark theme preference is restored after a page reload.
  test('persists dark theme across reload', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Toggle dark theme' }).click();

    await page.reload();

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('button', { name: 'Toggle dark theme' })).toHaveText('☀️');
  });

  // Verifies the toggle returns to light theme and that the light preference is retained after reload.
  test('returns to light theme and persists it', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Toggle dark theme' }).click();
    await page.getByRole('button', { name: 'Toggle dark theme' }).click();

    await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('button', { name: 'Toggle dark theme' })).toHaveText('🌙');

    await page.reload();

    await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('button', { name: 'Toggle dark theme' })).toHaveText('🌙');
  });
});
