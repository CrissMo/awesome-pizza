# Awesome Pizza Test Plan

## Application Overview

End-to-end test coverage plan for Awesome Pizza, a pizza ordering app at http://localhost:3000. The plan covers initial rendering, menu loading and errors, cart behavior and validation, order placement, order lookup and lifecycle, theme persistence, responsive layout, and accessibility-critical interactions.

## Test Scenarios

### 1. Menu and Initial Rendering

**Seed:** `tests/seed.spec.ts`

#### 1.1. Verify initial app rendering

**File:** `specs/menu.spec.ts`

**Steps:**
  1. Start with a fresh browser context and navigate to the application root.
    - expect: The page title is "Awesome Pizza - Order Online".
    - expect: The heading "🍕 Awesome Pizza" and subtitle are visible.
    - expect: The "Today's Menu" section is visible.
    - expect: The "Your Order" and "Order Management" sections are visible.
  2. Wait for the daily-menu request to complete.
    - expect: Exactly five pizza items are displayed.
    - expect: Each item shows an image, name, description, quantity display, and plus/minus controls.

#### 1.2. Verify real daily menu integration

**File:** `specs/menu.spec.ts`

**Steps:**
  1. Navigate to the app without mocking the daily-menu endpoint.
    - expect: The request to `/api/daily-menu` completes with HTTP 200.
    - expect: The response reports success and contains five menu items.
    - expect: Exactly five items are rendered in the menu.

#### 1.3. Verify menu API unsuccessful response

**File:** `specs/menu.spec.ts`

**Steps:**
  1. Route `/api/daily-menu` to return HTTP 503 with success=false.
    - expect: A visible error notification is shown.
    - expect: The notification identifies that the menu failed to load.
    - expect: The app remains usable and does not display stale or partial menu items.

#### 1.4. Verify menu network failure

**File:** `specs/menu.spec.ts`

**Steps:**
  1. Route `/api/daily-menu` and abort the network request.
    - expect: The menu loading notification is displayed.
    - expect: The menu container does not incorrectly show the empty cart or a successful menu state.
    - expect: The user can still interact with the order form controls.

#### 1.5. Verify menu API malformed data

**File:** `specs/menu.spec.ts`

**Steps:**
  1. Mock `/api/daily-menu` with HTTP 200, success=true, and an invalid or empty data value.
    - expect: The app does not throw an uncaught page error.
    - expect: An appropriate no-items or loading-error state is shown.
    - expect: No fabricated menu cards are rendered.

### 2. Cart Behavior

**Seed:** `tests/seed.spec.ts`

#### 2.1. Add, decrease, and remove a cart item

**File:** `specs/cart.spec.ts`

**Steps:**
  1. Use a fresh context and mock or load the real menu.
    - expect: The cart begins empty with "Your cart is empty" visible and total items equal to 0.
  2. Increase "Margherita Pizza" twice.
    - expect: The menu quantity changes to 2.
    - expect: One cart row represents Margherita Pizza with quantity 2.
    - expect: The total item count is 2.
  3. Decrease it once, then decrease it again.
    - expect: After the first decrease it is quantity 1 and total 1.
    - expect: After the second decrease it is removed, the empty-cart message returns, and total items is 0.
  4. Decrease an item that is already at zero.
    - expect: The quantity remains zero and no negative quantity or cart row is created.

#### 2.2. Manage multiple products and remove one

**File:** `specs/cart.spec.ts`

**Steps:**
  1. Add Margherita twice and Pepperoni once.
    - expect: Two cart rows are displayed with the correct names and quantities.
    - expect: The total item count is 3.
    - expect: Each menu card reflects its own quantity.
  2. Remove the Margherita cart row.
    - expect: Only Pepperoni remains.
    - expect: The Pepperoni quantity remains 1 and total items becomes 1.
    - expect: The removed item quantity in the menu resets to zero.

#### 2.3. Validate Place Order prerequisites

**File:** `specs/cart.spec.ts`

**Steps:**
  1. With a fresh cart, inspect "Place Order".
    - expect: The button is disabled.
  2. Enter whitespace-only text in "Your Name" without adding an item.
    - expect: The button remains disabled.
  3. Enter a valid name but leave the cart empty.
    - expect: The button remains disabled.
  4. Add one pizza.
    - expect: The button becomes enabled.
  5. Remove the only pizza.
    - expect: The button becomes disabled again.

#### 2.4. Preserve cart state during theme changes

**File:** `specs/cart.spec.ts`

**Steps:**
  1. Enter a customer name and add multiple items.
    - expect: The form and cart retain their quantities.
  2. Toggle the theme.
    - expect: The cart contents and customer name are unchanged.
    - expect: Theme changes do not trigger an order or clear the cart.

### 3. Order Creation and Lookup

**Seed:** `tests/seed.spec.ts`

#### 3.1. Create an order successfully

**File:** `specs/order.spec.ts`

**Steps:**
  1. Enter a unique customer name and add Margherita twice plus Pepperoni once.
    - expect: The Place Order button is enabled.
  2. Click "Place Order" and observe the POST `/api/orders` response.
    - expect: The response is HTTP 201 with success=true.
    - expect: The generated ID matches the app's order-ID format.
    - expect: The returned sender equals the entered name.
    - expect: The returned contents have the correct names and quantities.
  3. Inspect the success notification and order details.
    - expect: The notification confirms the order and includes the generated ID.
    - expect: The order details show ID, customer, item names, quantities, and RECEIVED status.
  4. Inspect the form and cart after submission.
    - expect: Customer name is cleared.
    - expect: The cart is empty.
    - expect: Total items is 0.
    - expect: Place Order is disabled.

#### 3.2. Reject placing an order with missing data

**File:** `specs/order.spec.ts`

**Steps:**
  1. Leave the name empty and attempt to enable or invoke Place Order.
    - expect: The button remains disabled and no POST request is sent.
  2. Enter a valid name but keep the cart empty.
    - expect: The button remains disabled and no POST request is sent.

#### 3.3. Handle order creation API failure

**File:** `specs/order.spec.ts`

**Steps:**
  1. Mock POST `/api/orders` to return an error status or abort the request.
    - expect: A visible error notification is shown.
    - expect: The cart and customer name are retained so the user can retry.
    - expect: No false success details or generated order ID are displayed.

#### 3.4. Look up an existing order

**File:** `specs/order.spec.ts`

**Steps:**
  1. Create an order through the API or UI, then enter its ID and click "Look Up Order".
    - expect: GET `/api/orders/{id}` returns HTTP 200.
    - expect: The notification says "Order found".
    - expect: Order details show the correct ID, sender, contents, and RECEIVED status.

#### 3.5. Reject empty and unknown order IDs

**File:** `specs/order.spec.ts`

**Steps:**
  1. Clear the Order ID field and click "Look Up Order".
    - expect: The notification says "Please enter an order ID".
    - expect: No order lookup request is sent.
  2. Enter a unique non-existing ID and click "Look Up Order".
    - expect: GET `/api/orders/{id}` returns HTTP 404.
    - expect: The notification contains the unknown ID and clear not-found text.
    - expect: Stale order details are not shown.

#### 3.6. Move an order through its lifecycle

**File:** `specs/order.spec.ts`

**Steps:**
  1. Create an order and look it up.
    - expect: The initial status is RECEIVED and "Mark as Delivering" and "Cancel Order" actions are available.
  2. Click "Mark as Delivering".
    - expect: A PUT request updates the order.
    - expect: The status changes to DELIVERING.
    - expect: The remaining action permits the order to be marked delivered.
  3. Click "Mark as Delivered".
    - expect: A PUT request updates the order.
    - expect: The status changes to DELIVERED.
    - expect: No status action buttons remain.

#### 3.7. Cancel a received order

**File:** `specs/order.spec.ts`

**Steps:**
  1. Create an order, look it up, and click "Cancel Order" while it is RECEIVED.
    - expect: A successful PUT request returns HTTP 200.
    - expect: The status changes to CANCELED.
    - expect: No status action buttons remain.
  2. Attempt to perform a status action after cancellation.
    - expect: No action controls are displayed and the CANCELED state remains stable.

#### 3.8. Handle order status update failure

**File:** `specs/order.spec.ts`

**Steps:**
  1. Mock the status PUT request to return HTTP 500 or abort it.
    - expect: The current status does not change optimistically.
    - expect: A visible error notification is shown.
    - expect: Available actions remain usable for a retry.

### 4. Theme and Persistence

**Seed:** `tests/seed.spec.ts`

#### 4.1. Toggle from light to dark theme

**File:** `specs/theme.spec.ts`

**Steps:**
  1. Start in a fresh browser context on the app root.
    - expect: The document has the light theme or no conflicting dark theme attribute.
  2. Click "Toggle dark theme".
    - expect: The html data-theme attribute becomes dark.
    - expect: The toggle icon changes to the sun.
    - expect: The visible content remains readable and correctly laid out.

#### 4.2. Persist dark theme across reload

**File:** `specs/theme.spec.ts`

**Steps:**
  1. Enable dark theme, then reload the page.
    - expect: The html data-theme attribute remains dark.
    - expect: The toggle continues to identify a switch to light theme.
    - expect: No brief flash or conflicting theme is visible after application initialization.

#### 4.3. Return to light theme

**File:** `specs/theme.spec.ts`

**Steps:**
  1. Enable dark theme, then activate the theme toggle again.
    - expect: The html data-theme attribute returns to light or is removed according to app behavior.
    - expect: The toggle icon returns to the moon.
    - expect: The preference remains correct after reload.

### 5. Responsive and Accessibility Smoke Coverage

**Seed:** `tests/seed.spec.ts`

#### 5.1. Verify desktop layout

**File:** `specs/responsive.spec.ts`

**Steps:**
  1. Open the app at 1280x720 or a standard desktop viewport.
    - expect: Header, menu, cart, and order management are readable without horizontal overflow.
    - expect: Menu items use the desktop grid without overlapping controls.
    - expect: The page may scroll vertically but core controls remain reachable.

#### 5.2. Verify mobile layout

**File:** `specs/responsive.spec.ts`

**Steps:**
  1. Open the app using a mobile viewport such as 390x844.
    - expect: No horizontal overflow or clipped text is visible.
    - expect: Menu cards stack into the available width.
    - expect: Name, cart, Place Order, and Order ID controls remain usable and reachable.
    - expect: Long names and descriptions wrap instead of overlapping controls.

#### 5.3. Verify keyboard and label accessibility

**File:** `specs/accessibility.spec.ts`

**Steps:**
  1. Tab through the page and inspect focus destinations.
    - expect: All quantity, theme, Place Order, and lookup controls receive a visible keyboard focus indicator.
    - expect: The name and order-ID inputs are associated with visible labels.
    - expect: Buttons expose accessible names rather than icon-only unnamed controls.
  2. Operate quantity, theme, form, and lookup controls using the keyboard.
    - expect: Controls activate and update state with the Enter or Space key where appropriate.
    - expect: Validation notifications are perceivable and do not trap keyboard focus.

#### 5.4. Check rapid repeated quantity changes

**File:** `specs/cart.spec.ts`

**Steps:**
  1. Rapidly click the plus control several times, then rapidly click minus until zero.
    - expect: The quantity and total item count always match the number of effective actions.
    - expect: No stale intermediate quantity or duplicate cart row appears.
    - expect: The final state is an empty cart with total items 0.

#### 5.5. Verify browser console and uncaught errors

**File:** `specs/smoke.spec.ts`

**Steps:**
  1. Exercise menu load, add/remove cart items, place an order, look it up, and toggle theme.
    - expect: No uncaught page exceptions occur.
    - expect: No console errors are produced for normal app operations.
    - expect: All network operations used in the happy path complete with expected status codes.
