// spec: spec/test.plan.md
// seed: tests/seed.spec.ts

import { test, expect, type Page } from '@playwright/test';

function menuItem(page: Page, name: string) {
  return page.locator('.menu-item').filter({ has: page.getByRole('heading', { name, level: 3 }) });
}

test.describe('Cart Theme Interaction', () => {
  // Verifies changing theme preserves the customer name and cart quantities.
  test('preserves cart state during theme changes', async ({ page }) => {
    await page.route('**/api/daily-menu', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true, data: [{ name: 'Margherita Pizza', description: 'Test pizza', imageUrl: 'assets/origs/margherita.png' }] }),
    }));
    await page.goto('/');

    await page.getByLabel('Your Name:').fill('Theme Customer');
    await menuItem(page, 'Margherita Pizza').getByRole('button', { name: '+', exact: true }).click();
    await menuItem(page, 'Margherita Pizza').getByRole('button', { name: '+', exact: true }).click();
    await page.getByRole('button', { name: 'Toggle dark theme' }).click();

    await expect(page.getByLabel('Your Name:')).toHaveValue('Theme Customer');
    await expect(page.locator('#cart-items .cart-item')).toContainText('Quantity: 2');
    await expect(page.locator('#total-items')).toHaveText('2');
  });

  // Verifies repeated quantity changes remain synchronized and end in an empty cart.
  test('handles rapid repeated quantity changes', async ({ page }) => {
    await page.route('**/api/daily-menu', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true, data: [{ name: 'Margherita Pizza', description: 'Test pizza', imageUrl: 'assets/origs/margherita.png' }] }),
    }));
    await page.goto('/');

    const item = menuItem(page, 'Margherita Pizza');
    for (let count = 0; count < 5; count++) await item.getByRole('button', { name: '+', exact: true }).click();
    await expect(item.locator('.quantity-display')).toHaveText('5');
    await expect(page.locator('#total-items')).toHaveText('5');

    for (let count = 0; count < 5; count++) await item.getByRole('button', { name: '−', exact: true }).click();
    await expect(item.locator('.quantity-display')).toHaveText('0');
    await expect(page.locator('#cart-items')).toContainText('Your cart is empty');
    await expect(page.locator('#total-items')).toHaveText('0');
  });
});
