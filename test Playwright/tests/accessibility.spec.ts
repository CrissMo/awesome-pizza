// spec: spec/test.plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Keyboard and Label Accessibility', () => {
  // Verifies primary controls have accessible names and form inputs have visible labels.
  test('exposes accessible labels and keyboard-operable controls', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByLabel('Your Name:')).toBeVisible();
    await expect(page.getByLabel('Order ID:')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Toggle dark theme' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Look Up Order' })).toBeEnabled();

    await page.getByLabel('Order ID:').focus();
    await page.keyboard.type('missing-keyboard-order');
    await page.keyboard.press('Enter');

    await expect(page.locator('#notification')).toContainText('Order not found');
  });
});
