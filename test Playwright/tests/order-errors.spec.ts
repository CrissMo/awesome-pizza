// spec: spec/test.plan.md
// seed: tests/seed.spec.ts

import { test, expect, type Page } from '@playwright/test';

function menuItem(page: Page, name: string) {
  return page.locator('.menu-item').filter({ has: page.getByRole('heading', { name, level: 3 }) });
}

test.describe('Order Error Handling', () => {
  // Verifies order creation failures preserve the form and cart for retry.
  test('preserves cart and name after order creation API failure', async ({ page }) => {
    await page.route('**/api/daily-menu', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true, data: [{ name: 'Margherita Pizza', description: 'Test pizza', imageUrl: 'assets/origs/margherita.png' }] }),
    }));
    await page.route('**/api/orders', (route) => route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ success: false, message: 'Failed to create order' }),
    }));
    await page.goto('/');

    await page.getByLabel('Your Name:').fill('Retry Customer');
    await menuItem(page, 'Margherita Pizza').getByRole('button', { name: '+', exact: true }).click();
    await page.getByRole('button', { name: 'Place Order' }).click();

    await expect(page.locator('#notification')).toHaveText('Failed to place order: Failed to create order');
    await expect(page.getByLabel('Your Name:')).toHaveValue('Retry Customer');
    await expect(page.locator('#cart-items')).toContainText('Margherita Pizza');
    await expect(page.locator('#total-items')).toHaveText('1');
  });

  // Verifies failed status updates leave the current status and actions available.
  test('keeps order status unchanged after update failure', async ({ page, request }) => {
    const create = await request.post('/api/orders', { data: { sender: 'Status Failure Customer', contents: [{ name: 'Margherita Pizza', quantity: 1 }] } });
    expect(create.status()).toBe(201);
    const created = await create.json();

    await page.goto('/');
    await page.getByLabel('Order ID:').fill(created.data.id);
    await page.getByRole('button', { name: 'Look Up Order' }).click();

    await page.route(`**/api/orders/${created.data.id}`, (route) => route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ success: false, message: 'Status update failed' }),
    }));
    await page.getByRole('button', { name: 'Mark as Delivering' }).click();

    await expect(page.locator('#order-details .status-badge')).toHaveText('RECEIVED');
    await expect(page.locator('#notification')).toHaveText('Failed to update order: Status update failed');
    await expect(page.getByRole('button', { name: 'Mark as Delivering' })).toBeVisible();
  });
});
