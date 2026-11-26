import { test, expect, type Page } from '@playwright/test';

const menuItems = [
  {
    name: 'Margherita Pizza',
    description: 'Classic pizza with fresh tomatoes, mozzarella cheese, and basil',
    imageUrl: 'assets/origs/margherita.png',
  },
  {
    name: 'Pepperoni Pizza',
    description: 'Traditional pizza topped with pepperoni and mozzarella cheese',
    imageUrl: 'assets/origs/pepperoni.png',
  },
];

async function openPageWithMenu(page: Page) {
  await page.route('**/api/daily-menu', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true, data: menuItems }),
    });
  });

  await page.goto('/');
}

function menuItem(page: Page, name: string) {
  return page.locator('.menu-item').filter({
    has: page.getByRole('heading', { name, level: 3 }),
  });
}

// Verifies quantity controls update the menu, cart contents, and total, including returning to an empty cart.
test('adding, decreasing, and removing an item updates its quantity and cart total', async ({ page }) => {
  await openPageWithMenu(page);

  const margherita = menuItem(page, 'Margherita Pizza');
  await margherita.getByRole('button', { name: '+', exact: true }).click();
  await margherita.getByRole('button', { name: '+', exact: true }).click();

  await expect(page.locator('#cart-items .cart-item')).toHaveCount(1);
  await expect(page.locator('#cart-items .cart-item')).toContainText('Margherita Pizza');
  await expect(page.locator('#cart-items .cart-item')).toContainText('Quantity: 2');
  await expect(page.locator('#total-items')).toHaveText('2');
  await expect(menuItem(page, 'Margherita Pizza').locator('.quantity-display')).toHaveText('2');

  await menuItem(page, 'Margherita Pizza').getByRole('button', { name: '−', exact: true }).click();
  await expect(page.locator('#cart-items .cart-item')).toContainText('Quantity: 1');
  await expect(page.locator('#total-items')).toHaveText('1');

  await menuItem(page, 'Margherita Pizza').getByRole('button', { name: '−', exact: true }).click();
  await expect(page.locator('#cart-items .cart-item')).toHaveCount(0);
  await expect(page.locator('#cart-items')).toContainText('Your cart is empty');
  await expect(page.locator('#total-items')).toHaveText('0');
});

// Verifies quantities and total for multiple products, then checks removing one product preserves the other.
test('cart represents multiple products and quantities correctly', async ({ page }) => {
  await openPageWithMenu(page);

  await menuItem(page, 'Margherita Pizza').getByRole('button', { name: '+', exact: true }).click();
  await menuItem(page, 'Margherita Pizza').getByRole('button', { name: '+', exact: true }).click();
  await menuItem(page, 'Pepperoni Pizza').getByRole('button', { name: '+', exact: true }).click();

  const cartItems = page.locator('#cart-items .cart-item');
  await expect(cartItems).toHaveCount(2);
  await expect(cartItems.nth(0)).toContainText('Margherita Pizza');
  await expect(cartItems.nth(0)).toContainText('Quantity: 2');
  await expect(cartItems.nth(1)).toContainText('Pepperoni Pizza');
  await expect(cartItems.nth(1)).toContainText('Quantity: 1');
  await expect(page.locator('#total-items')).toHaveText('3');

  await cartItems.nth(0).getByRole('button', { name: 'Remove' }).click();
  await expect(cartItems).toHaveCount(1);
  await expect(cartItems.first()).toContainText('Pepperoni Pizza');
  await expect(page.locator('#total-items')).toHaveText('1');
});

// Verifies Place Order requires a non-blank customer name and at least one cart item.
test('Place Order is enabled only when the customer name and a cart item are present', async ({ page }) => {
  await openPageWithMenu(page);

  const placeOrder = page.getByRole('button', { name: 'Place Order' });
  const customerName = page.getByLabel('Your Name:');
  await expect(placeOrder).toBeDisabled();

  await customerName.fill('   ');
  await expect(placeOrder).toBeDisabled();

  await customerName.fill('Test Customer');
  await expect(placeOrder).toBeDisabled();

  await menuItem(page, 'Margherita Pizza').getByRole('button', { name: '+', exact: true }).click();
  await expect(placeOrder).toBeEnabled();

  await page
    .locator('#cart-items .cart-item')
    .getByRole('button', { name: 'Remove' })
    .click();
  await expect(placeOrder).toBeDisabled();
});
