# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: frontend\routes-and-forms.spec.ts >> [FRONTEND] customer routes and forms >> Customer cart shows the empty-cart state for a signed-in session
- Location: tests\frontend\routes-and-forms.spec.ts:47:3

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
  1   | import {
  2   |   annotateExpected,
  3   |   expect,
  4   |   mockLocalApi,
  5   |   respondJson,
  6   |   setCustomerSession,
  7   |   test,
  8   | } from '../support/qa-fixtures';
  9   | 
  10  | test.describe('[FRONTEND] customer routes and forms', () => {
  11  |   test('Customer login page loads and rejects an empty phone number locally', async ({
  12  |     page,
  13  |   }, testInfo) => {
  14  |     annotateExpected(
  15  |       testInfo,
  16  |       'The login page is reachable; empty phone input shows validation without sending an API request.',
  17  |     );
  18  |     let apiRequests = 0;
  19  |     page.on('request', (request) => {
  20  |       if (request.url().startsWith('https://localhost:7102/api/')) apiRequests += 1;
  21  |     });
  22  | 
  23  |     await page.goto('/customer/login');
  24  |     await expect(
  25  |       page.getByRole('heading', { name: 'A little sweetness starts here.' }),
  26  |     ).toBeVisible();
  27  |     await page.getByRole('button', { name: 'Send sign-in code' }).click();
  28  |     await expect(page.getByText('Enter your registered phone number.')).toBeVisible();
  29  |     expect(apiRequests).toBe(0);
  30  |   });
  31  | 
  32  |   for (const route of [
  33  |     '/customer/menu',
  34  |     '/customer/cart',
  35  |     '/customer/orders',
  36  |     '/customer/order-confirmation',
  37  |   ]) {
  38  |     test(`Customer route ${route} redirects when unauthenticated`, async ({
  39  |       page,
  40  |     }, testInfo) => {
  41  |       annotateExpected(testInfo, 'Unauthenticated customers are redirected to /customer/login.');
  42  |       await page.goto(route);
  43  |       await expect(page).toHaveURL(/\/customer\/login$/);
  44  |     });
  45  |   }
  46  | 
  47  |   test('Customer cart shows the empty-cart state for a signed-in session', async ({
  48  |     page,
  49  |   }, testInfo) => {
  50  |     annotateExpected(
  51  |       testInfo,
  52  |       'An empty cart displays its empty state and menu link without calling the backend.',
  53  |     );
  54  |     await setCustomerSession(page);
  55  |     await page.goto('/customer/cart');
> 56  |     await expect(page.getByRole('heading', { name: 'Your cart' })).toBeVisible();
      |                                                                    ^ Error: expect(locator).toBeVisible() failed
  57  |     await expect(
  58  |       page.getByText('Your cart is waiting for something delicious.'),
  59  |     ).toBeVisible();
  60  |     await expect(page.getByRole('link', { name: 'Browse the menu' })).toHaveAttribute(
  61  |       'href',
  62  |       '/customer/menu',
  63  |     );
  64  |   });
  65  | });
  66  | 
  67  | test.describe('[FRONTEND] staff routes and forms', () => {
  68  |   test('Staff login still submits credentials and opens the staff menu', async ({
  69  |     page,
  70  |   }) => {
  71  |     let loginPayload: Record<string, unknown> | undefined;
  72  |     await mockLocalApi(page, async (route) => {
  73  |       const request = route.request();
  74  |       const url = new URL(request.url());
  75  |       if (url.pathname === '/api/staff/login' && request.method() === 'POST') {
  76  |         loginPayload = request.postDataJSON() as Record<string, unknown>;
  77  |         await respondJson(route, {
  78  |           accessToken: 'qa-staff-token',
  79  |           tokenType: 'Bearer',
  80  |           expiresAtUtc: '2099-01-01T00:00:00Z',
  81  |           staff: {
  82  |             id: 920,
  83  |             staffId: 'WB920',
  84  |             displayName: 'QA Staff',
  85  |             email: 'qa.staff@example.invalid',
  86  |             phoneNumber: '5550100',
  87  |             isActive: true,
  88  |           },
  89  |         });
  90  |       } else if (url.pathname === '/api/menu-items/all') {
  91  |         await respondJson(route, []);
  92  |       } else if (url.pathname === '/api/categories/active') {
  93  |         await respondJson(route, []);
  94  |       } else {
  95  |         await route.fulfill({
  96  |           status: 404,
  97  |           headers: { 'access-control-allow-origin': 'http://localhost:4201' },
  98  |         });
  99  |       }
  100 |     });
  101 | 
  102 |     await page.goto('/staff/login');
  103 |     await page.getByLabel('Email').fill('qa.staff@example.invalid');
  104 |     await page.getByLabel('Password').fill('TestPassword1!');
  105 |     await page.getByRole('button', { name: 'Sign in' }).click();
  106 | 
  107 |     await expect(page).toHaveURL(/\/staff\/menu$/);
  108 |     expect(loginPayload).toEqual({
  109 |       email: 'qa.staff@example.invalid',
  110 |       password: 'TestPassword1!',
  111 |     });
  112 |   });
  113 | 
  114 |   test('Staff can register through the existing staff endpoint', async ({
  115 |     page,
  116 |   }, testInfo) => {
  117 |     annotateExpected(
  118 |       testInfo,
  119 |       'The login-page link opens registration and submits the DTO fields to POST /api/staff.',
  120 |     );
  121 |     let registrationPayload: Record<string, unknown> | undefined;
  122 |     await mockLocalApi(page, async (route) => {
  123 |       const request = route.request();
  124 |       const url = new URL(request.url());
  125 |       if (url.pathname === '/api/staff' && request.method() === 'POST') {
  126 |         registrationPayload = request.postDataJSON() as Record<string, unknown>;
  127 |         await respondJson(
  128 |           route,
  129 |           {
  130 |             id: 921,
  131 |             staffId: 'WB921',
  132 |             displayName: 'QA Staff',
  133 |             email: 'qa.staff@example.invalid',
  134 |             phoneNumber: '5550100',
  135 |             isActive: true,
  136 |           },
  137 |           201,
  138 |         );
  139 |       } else {
  140 |         await route.fulfill({
  141 |           status: 404,
  142 |           headers: { 'access-control-allow-origin': 'http://localhost:4201' },
  143 |         });
  144 |       }
  145 |     });
  146 | 
  147 |     await page.goto('/staff/login');
  148 |     const registrationPrompt = page.locator('.register-link');
  149 |     const registrationLink = page.getByRole('link', {
  150 |       name: 'Create staff account',
  151 |     });
  152 |     await expect(registrationLink).toBeVisible();
  153 |     await expect(registrationPrompt).toHaveCSS('color', 'rgb(116, 103, 95)');
  154 |     await expect(registrationPrompt).toHaveCSS('text-align', 'center');
  155 |     await expect(registrationLink).toHaveCSS('color', 'rgb(86, 59, 46)');
  156 |     await expect(registrationLink).toHaveCSS('font-weight', '700');
```