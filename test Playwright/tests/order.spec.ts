import { test, expect, type APIRequestContext, type Page } from '@playwright/test';

function menuItem(page: Page, name: string) {
  return page.locator('.menu-item').filter({
    has: page.getByRole('heading', { name, level: 3 }),
  });
}

async function createOrder(request: APIRequestContext) {
  const response = await request.post('/api/orders', {
    data: {
      sender: `Lifecycle Customer ${Date.now()}`,
      contents: [{ name: 'Margherita Pizza', quantity: 1 }],
    },
  });
  expect(response.status()).toBe(201);

  const body: {
    success: boolean;
    data: { id: string; sender: string; status: string };
  } = await response.json();
  expect(body.success).toBe(true);
  return body.data;
}

// Verifies a successful order submission shows the order details and resets the form and cart.
test('creates an order, displays its details, and clears the cart and customer name', async ({ page }) => {
  await page.goto('/');

  const customerName = `Playwright Customer ${Date.now()}`;
  await page.getByLabel('Your Name:').fill(customerName);

  await menuItem(page, 'Margherita Pizza').getByRole('button', { name: '+', exact: true }).click();
  await menuItem(page, 'Margherita Pizza').getByRole('button', { name: '+', exact: true }).click();
  await menuItem(page, 'Pepperoni Pizza').getByRole('button', { name: '+', exact: true }).click();

  const orderResponsePromise = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/orders') && response.request().method() === 'POST',
  );
  await page.getByRole('button', { name: 'Place Order' }).click();

  const orderResponse = await orderResponsePromise;
  expect(orderResponse.status()).toBe(201);
  const responseBody = await orderResponse.json();
  expect(responseBody.success).toBe(true);

  const order = responseBody.data;
  expect(order.id).toMatch(/^order-\d+-\d+$/);
  expect(order.sender).toBe(customerName);
  expect(order.contents).toEqual([
    { name: 'Margherita Pizza', quantity: 2 },
    { name: 'Pepperoni Pizza', quantity: 1 },
  ]);

  await expect(page.locator('#notification')).toContainText('Order placed successfully!');
  await expect(page.locator('#notification')).toContainText(order.id);

  const orderDetails = page.locator('#order-details');
  await expect(orderDetails).toBeVisible();
  await expect(orderDetails).toContainText(order.id);
  await expect(orderDetails.getByText(customerName, { exact: true })).toBeVisible();
  await expect(orderDetails).toContainText('Margherita Pizza');
  await expect(orderDetails).toContainText('×2');
  await expect(orderDetails).toContainText('Pepperoni Pizza');
  await expect(orderDetails).toContainText('×1');

  await expect(page.getByLabel('Your Name:')).toHaveValue('');
  await expect(page.locator('#cart-items')).toContainText('Your cart is empty');
  await expect(page.locator('#total-items')).toHaveText('0');
  await expect(page.getByRole('button', { name: 'Place Order' })).toBeDisabled();
});

// Verifies an existing order can be found by ID and its customer, ID, and initial status are shown.
test('looks up an existing order and displays its details', async ({ page, request }) => {
  const order = await createOrder(request);
  await page.goto('/');
  await page.getByLabel('Order ID:').fill(order.id);

  const lookupResponsePromise = page.waitForResponse(
    (response) =>
      response.url().endsWith(`/api/orders/${order.id}`) && response.request().method() === 'GET',
  );
  await page.getByRole('button', { name: 'Look Up Order' }).click();

  const lookupResponse = await lookupResponsePromise;
  expect(lookupResponse.status()).toBe(200);
  await expect(page.locator('#notification')).toHaveText('Order found');
  await expect(page.locator('#order-details')).toContainText(order.id);
  await expect(page.locator('#order-details')).toContainText(order.sender);
  await expect(page.locator('#order-details .status-badge')).toHaveText('RECEIVED');
});

// Verifies the available actions move an order through RECEIVED, DELIVERING, and DELIVERED.
test('moves an order from RECEIVED to DELIVERING to DELIVERED', async ({ page, request }) => {
  const order = await createOrder(request);
  await page.goto('/');
  await page.getByLabel('Order ID:').fill(order.id);
  await page.getByRole('button', { name: 'Look Up Order' }).click();

  const orderDetails = page.locator('#order-details');
  await expect(orderDetails.locator('.status-badge')).toHaveText('RECEIVED');

  const deliveringResponsePromise = page.waitForResponse(
    (response) =>
      response.url().endsWith(`/api/orders/${order.id}`) && response.request().method() === 'PUT',
  );
  await orderDetails.getByRole('button', { name: 'Mark as Delivering' }).click();
  const deliveringResponse = await deliveringResponsePromise;
  expect(deliveringResponse.status()).toBe(200);
  await expect(orderDetails.locator('.status-badge')).toHaveText('DELIVERING');

  const deliveredResponsePromise = page.waitForResponse(
    (response) =>
      response.url().endsWith(`/api/orders/${order.id}`) && response.request().method() === 'PUT',
  );
  await orderDetails.getByRole('button', { name: 'Mark as Delivered' }).click();
  const deliveredResponse = await deliveredResponsePromise;
  expect(deliveredResponse.status()).toBe(200);
  await expect(orderDetails.locator('.status-badge')).toHaveText('DELIVERED');
  await expect(orderDetails.getByRole('button')).toHaveCount(0);
});

// Verifies a received order can be canceled and no further status actions remain.
test('cancels an order while it is RECEIVED', async ({ page, request }) => {
  const order = await createOrder(request);
  await page.goto('/');
  await page.getByLabel('Order ID:').fill(order.id);
  await page.getByRole('button', { name: 'Look Up Order' }).click();

  const orderDetails = page.locator('#order-details');
  await expect(orderDetails.locator('.status-badge')).toHaveText('RECEIVED');

  const cancelResponsePromise = page.waitForResponse(
    (response) =>
      response.url().endsWith(`/api/orders/${order.id}`) && response.request().method() === 'PUT',
  );
  await orderDetails.getByRole('button', { name: 'Cancel Order' }).click();
  const cancelResponse = await cancelResponsePromise;

  expect(cancelResponse.status()).toBe(200);
  await expect(orderDetails.locator('.status-badge')).toHaveText('CANCELED');
  await expect(orderDetails.getByRole('button')).toHaveCount(0);
});

// Verifies empty IDs are rejected locally and unknown IDs show the not-found error.
test('shows errors for empty and invalid order IDs', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Look Up Order' }).click();
  await expect(page.locator('#notification')).toHaveText('Please enter an order ID');

  const invalidOrderId = `missing-${Date.now()}`;
  await page.getByLabel('Order ID:').fill(invalidOrderId);
  const lookupResponsePromise = page.waitForResponse(
    (response) =>
      response.url().endsWith(`/api/orders/${invalidOrderId}`) && response.request().method() === 'GET',
  );
  await page.getByRole('button', { name: 'Look Up Order' }).click();

  const lookupResponse = await lookupResponsePromise;
  expect(lookupResponse.status()).toBe(404);
  await expect(page.locator('#notification')).toHaveText(
    `Order not found: Order with ID '${invalidOrderId}' not found`,
  );
});

// Order lifecycle coverage above includes lookup, status transitions, cancellation, and invalid ID handling.
