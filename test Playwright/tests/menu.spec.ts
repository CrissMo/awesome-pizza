import { test, expect } from '@playwright/test';

const mockedMenuItems = [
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
  {
    name: 'Quattro Stagioni',
    description: 'Four seasons pizza with artichokes, ham, mushrooms, and olives',
    imageUrl: 'assets/origs/quattro.png',
  },
  {
    name: 'Vegetarian Delight',
    description: 'Fresh vegetables including bell peppers, onions, mushrooms, and tomatoes',
    imageUrl: 'assets/origs/vegetarian.png',
  },
  {
    name: 'BBQ Chicken Pizza',
    description: 'Grilled chicken with BBQ sauce, red onions, and cilantro',
    imageUrl: 'assets/origs/bbq-chicken.png',
  },
];

async function mockDailyMenu(page: import('@playwright/test').Page) {
  await page.route('**/api/daily-menu', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        data: mockedMenuItems,
        message: 'Daily menu retrieved successfully',
      }),
    });
  });
}

// Verifies the app title, brand header, and daily menu heading are visible on page load.
test('page loads with the Pizza header and Today\'s Menu heading', async ({ page }) => {
  await mockDailyMenu(page);
  await page.goto('/');

  await expect(page).toHaveTitle('Awesome Pizza - Order Online');
  await expect(page.getByRole('heading', { name: '🍕 Awesome Pizza', level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: "Today's Menu" })).toBeVisible();
});

// Verifies the dark theme selection persists after reloading the page.
test('toggles to dark theme and keeps it after reload', async ({ page }) => {
  await mockDailyMenu(page);
  await page.goto('/');

  await page.getByRole('button', { name: 'Toggle dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Toggle dark theme' })).toHaveText('☀️');

  await page.reload();

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Toggle dark theme' })).toHaveText('☀️');
});

// Verifies a successful menu response renders all five pizzas with their descriptions.
test('renders exactly five mock menu items and their descriptions', async ({ page }) => {
  await mockDailyMenu(page);
  await page.goto('/');

  const menu = page.locator('#menu-container');
  await expect(menu.locator('.menu-item')).toHaveCount(5);

  for (const item of mockedMenuItems) {
    await expect(page.getByRole('heading', { name: item.name, level: 3 })).toBeVisible();
    await expect(menu.getByText(item.description, { exact: true })).toBeVisible();
  }
});

// Verifies the real daily menu API succeeds with five items and they appear in the UI.
test('loads five pizza items through the real API', async ({ page }) => {
  const responsePromise = page.waitForResponse(
    (response) => response.url().endsWith('/api/daily-menu') && response.status() === 200,
  );

  await page.goto('/');
  const response = await responsePromise;
  const body = await response.json();

  expect(body.success).toBe(true);
  expect(body.data).toHaveLength(5);
  await expect(page.locator('#menu-container').locator('.menu-item')).toHaveCount(5);
});

// Verifies an unsuccessful API response displays the menu loading error notification.
test('shows an error notification when the menu API returns an unsuccessful response', async ({ page }) => {
  await page.route('**/api/daily-menu', async (route) => {
    await route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({
        success: false,
        error: 'Service unavailable',
        message: 'Failed to retrieve daily menu',
      }),
    });
  });

  await page.goto('/');

  await expect(page.locator('#notification')).toHaveClass(/error/);
  await expect(page.locator('#notification')).toHaveText('Failed to load menu');
});

// Verifies a network failure displays the menu request error notification.
test('shows an error notification when the menu request fails', async ({ page }) => {
  await page.route('**/api/daily-menu', (route) => route.abort('failed'));

  await page.goto('/');

  await expect(page.locator('#notification')).toHaveClass(/error/);
  await expect(page.locator('#notification')).toHaveText('Error loading menu');
});
