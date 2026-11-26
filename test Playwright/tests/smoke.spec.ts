// spec: spec/test.plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Browser Smoke', () => {
  // Verifies normal happy-path interactions do not create uncaught page or console errors.
  test('completes core interactions without browser errors', async ({ page }) => {
    const pageErrors: Error[] = [];
    const consoleErrors: string[] = [];
    page.on('pageerror', (error) => pageErrors.push(error));
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });

    await page.goto('/');
    await page.getByRole('button', { name: 'Toggle dark theme' }).click();

    const margherita = page.locator('.menu-item').filter({ has: page.getByRole('heading', { name: 'Margherita Pizza', level: 3 }) });
    await margherita.getByRole('button', { name: '+', exact: true }).click();
    await page.getByLabel('Your Name:').fill('Smoke Test Customer');
    await page.getByRole('button', { name: 'Place Order' }).click();

    await expect(page.locator('#notification')).toContainText('Order placed successfully');
    await expect(page.locator('#order-details')).toBeVisible();

    const orderId = await page.locator('#order-details .order-info-value').first().textContent();
    await page.getByLabel('Order ID:').fill(orderId || '');
    await page.getByRole('button', { name: 'Look Up Order' }).click();

    await expect(page.locator('#notification')).toHaveText('Order found');
    expect(pageErrors).toHaveLength(0);
    expect(consoleErrors).toHaveLength(0);
  });
});
