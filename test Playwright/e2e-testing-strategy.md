# E2E Testing Strategy

## Scope

Awesome Pizza is a small pizza-ordering application with a menu, shopping cart, order creation, order lookup, order status management, and theme preferences.

The E2E suite should test complete user journeys rather than isolated UI elements.

## Critical Test Coverage

### 1. Daily Menu

- Page loads and the title/header are visible.
- Five pizza items load from `/api/daily-menu`.
- Menu loading failure produces an error notification.

### 2. Cart Behavior

- Increasing an item quantity updates the cart and total item count.
- Decreasing or removing items updates the cart correctly.
- Multiple products and quantities are represented correctly.
- The Place Order button remains disabled until both a customer name and at least one cart item are present.

### 3. Order Creation

- Submit a valid order.
- Verify the success notification and generated order ID.
- Verify the cart and customer name are cleared after submission.
- Verify order details contain the customer and selected quantities.

### 4. Order Lifecycle

- Look up an existing order by ID.
- Verify the `RECEIVED`, `DELIVERING`, and `DELIVERED` transitions.
- Verify cancellation behavior for a received order.
- Verify invalid or empty order IDs show appropriate errors.

### 5. Theme

- Toggle between light and dark themes.
- Verify the preference persists after a page reload.

## Test Design

Keep tests independent:

- Use one browser context per test.
- Use a unique customer name for each test.
- Clean up created orders through API calls or restart test data.
- Mock menu and API responses for deterministic menu and failure tests.
- Use real API calls for at least one happy-path integration test.
- Avoid testing static image loading or unrelated third-party resources.

Suggested suite structure:

```text
tests/
  menu.spec.ts
  cart.spec.ts
  order.spec.ts
  order-status.spec.ts
  theme.spec.ts
```

Use accessible locators where possible:

```ts
page.getByRole('heading', { name: 'Today’s Menu' })
page.getByRole('button', { name: '+' })
page.getByLabel('Your Name:')
page.getByRole('button', { name: 'Place Order' })
```

Avoid brittle DOM-structure selectors. Use element IDs only where no accessible role or label is available.

## Playwright Configuration

Update `playwright.config.ts` to:

- Set `baseURL: 'http://localhost:3000'`.
- Start the application using `webServer` if it is not already running.
- Add Chromium, Firefox, and WebKit projects after Chromium is stable.
- Capture screenshots and traces on failure.
- Run a mobile viewport project for responsive behavior.

Example configuration settings:

```ts
use: {
  baseURL: 'http://localhost:3000',
  trace: 'retain-on-failure',
  screenshot: 'only-on-failure',
  video: 'retain-on-failure',
},
webServer: {
  command: 'npm start',
  url: 'http://localhost:3000',
  reuseExistingServer: !process.env.CI,
},
```

## CI Strategy

Run the E2E suite on pull requests and before deployments:

1. Install dependencies and Playwright browsers.
2. Start the application.
3. Run Chromium tests.
4. Retain the HTML report and traces for failed runs.
5. Run Firefox and WebKit after Chromium coverage is stable.

Replace the external Playwright homepage test in `tests/example.spec.ts` with application-specific user journeys.
