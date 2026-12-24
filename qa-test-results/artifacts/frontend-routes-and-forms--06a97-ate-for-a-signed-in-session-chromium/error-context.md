# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: frontend\routes-and-forms.spec.ts >> [FRONTEND] customer routes and forms >> Customer cart shows the empty-cart state for a signed-in session
- Location: tests\frontend\routes-and-forms.spec.ts:40:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Your cart' })
Expected: visible
Error: strict mode violation: getByRole('heading', { name: 'Your cart' }) resolved to 2 elements:
    1) <h1 id="cart-title" _ngcontent-ng-c2920358177="">Your cart</h1> aka getByRole('heading', { name: 'Your cart', exact: true })
    2) <h2 id="empty-cart-title" _ngcontent-ng-c2920358177="">Your cart is waiting for something delicious.</h2> aka getByRole('heading', { name: 'Your cart is waiting for' })

Call log:
  - Expect "toBeVisible" getByRole('heading', { name: 'Your cart' }) with timeout 5000ms
  - waiting for getByRole('heading', { name: 'Your cart' })

```

# Page snapshot

```yaml
- main [ref=e4]:
  - generic [ref=e5]:
    - link "Whisk and Bliss menu" [ref=e6] [cursor=pointer]:
      - /url: customer/menu
      - generic [aria-hidden] [ref=e7]: W
      - generic [ref=e8]: Whisk & Bliss
    - link "Back to Menu" [ref=e9] [cursor=pointer]:
      - /url: customer/menu
  - region "Your cart" [ref=e10]:
    - paragraph [ref=e11]: YOUR ORDER
    - heading "Your cart" [level=1] [ref=e12]
    - paragraph [ref=e13]: Review your treats and add your delivery details.
  - region "Your cart is waiting for something delicious." [ref=e14]:
    - heading "Your cart is waiting for something delicious." [level=2] [ref=e15]
    - paragraph [ref=e16]: Browse the menu and add a dish to get started.
    - link "Browse the menu" [ref=e17] [cursor=pointer]:
      - /url: customer/menu
```

# Test source

```ts
  1  | import { annotateExpected, expect, setCustomerSession, test } from '../support/qa-fixtures';
  2  | 
  3  | test.describe('[FRONTEND] customer routes and forms', () => {
  4  |   test('Customer login page loads and rejects an empty phone number locally', async ({
  5  |     page,
  6  |   }, testInfo) => {
  7  |     annotateExpected(
  8  |       testInfo,
  9  |       'The login page is reachable; empty phone input shows validation without sending an API request.',
  10 |     );
  11 |     let apiRequests = 0;
  12 |     page.on('request', (request) => {
  13 |       if (request.url().startsWith('https://localhost:7102/api/')) apiRequests += 1;
  14 |     });
  15 | 
  16 |     await page.goto('/customer/login');
  17 |     await expect(
  18 |       page.getByRole('heading', { name: 'A little sweetness starts here.' }),
  19 |     ).toBeVisible();
  20 |     await page.getByRole('button', { name: 'Send sign-in code' }).click();
  21 |     await expect(page.getByText('Enter your registered phone number.')).toBeVisible();
  22 |     expect(apiRequests).toBe(0);
  23 |   });
  24 | 
  25 |   for (const route of [
  26 |     '/customer/menu',
  27 |     '/customer/cart',
  28 |     '/customer/orders',
  29 |     '/customer/order-confirmation',
  30 |   ]) {
  31 |     test(`Customer route ${route} redirects when unauthenticated`, async ({
  32 |       page,
  33 |     }, testInfo) => {
  34 |       annotateExpected(testInfo, 'Unauthenticated customers are redirected to /customer/login.');
  35 |       await page.goto(route);
  36 |       await expect(page).toHaveURL(/\/customer\/login$/);
  37 |     });
  38 |   }
  39 | 
  40 |   test('Customer cart shows the empty-cart state for a signed-in session', async ({
  41 |     page,
  42 |   }, testInfo) => {
  43 |     annotateExpected(
  44 |       testInfo,
  45 |       'An empty cart displays its empty state and menu link without calling the backend.',
  46 |     );
  47 |     await setCustomerSession(page);
  48 |     await page.goto('/customer/cart');
> 49 |     await expect(page.getByRole('heading', { name: 'Your cart' })).toBeVisible();
     |                                                                    ^ Error: expect(locator).toBeVisible() failed
  50 |     await expect(
  51 |       page.getByText('Your cart is waiting for something delicious.'),
  52 |     ).toBeVisible();
  53 |     await expect(page.getByRole('link', { name: 'Browse the menu' })).toHaveAttribute(
  54 |       'href',
  55 |       '/customer/menu',
  56 |     );
  57 |   });
  58 | });
  59 | 
  60 | test.describe('[FRONTEND] staff routes and forms', () => {
  61 |   test('Staff login page validates empty credentials locally', async ({ page }, testInfo) => {
  62 |     annotateExpected(
  63 |       testInfo,
  64 |       'Submitting an empty login form displays email and password validation without an API request.',
  65 |     );
  66 |     let apiRequests = 0;
  67 |     page.on('request', (request) => {
  68 |       if (request.url().startsWith('https://localhost:7102/api/')) apiRequests += 1;
  69 |     });
  70 | 
  71 |     await page.goto('/staff/login');
  72 |     await expect(page.getByRole('heading', { name: 'Staff sign in' })).toBeVisible();
  73 |     await page.getByRole('button', { name: 'Sign in' }).click();
  74 |     await expect(page.getByText('Enter a valid email address.')).toBeVisible();
  75 |     await expect(page.getByText('Password is required.')).toBeVisible();
  76 |     expect(apiRequests).toBe(0);
  77 |   });
  78 | 
  79 |   for (const route of ['/staff/menu', '/staff/categories', '/staff/orders']) {
  80 |     test(`Staff route ${route} redirects when unauthenticated`, async ({
  81 |       page,
  82 |     }, testInfo) => {
  83 |       annotateExpected(testInfo, 'Unauthenticated staff are redirected to /staff/login.');
  84 |       await page.goto(route);
  85 |       await expect(page).toHaveURL(/\/staff\/login$/);
  86 |     });
  87 |   }
  88 | });
  89 | 
```