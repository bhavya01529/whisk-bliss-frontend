import { annotateExpected, expect, setCustomerSession, test } from '../support/qa-fixtures';

test.describe('[FRONTEND] customer routes and forms', () => {
  test('Customer login page loads and rejects an empty phone number locally', async ({
    page,
  }, testInfo) => {
    annotateExpected(
      testInfo,
      'The login page is reachable; empty phone input shows validation without sending an API request.',
    );
    let apiRequests = 0;
    page.on('request', (request) => {
      if (request.url().startsWith('https://localhost:7102/api/')) apiRequests += 1;
    });

    await page.goto('/customer/login');
    await expect(
      page.getByRole('heading', { name: 'A little sweetness starts here.' }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Send sign-in code' }).click();
    await expect(page.getByText('Enter your registered phone number.')).toBeVisible();
    expect(apiRequests).toBe(0);
  });

  for (const route of [
    '/customer/menu',
    '/customer/cart',
    '/customer/orders',
    '/customer/order-confirmation',
  ]) {
    test(`Customer route ${route} redirects when unauthenticated`, async ({
      page,
    }, testInfo) => {
      annotateExpected(testInfo, 'Unauthenticated customers are redirected to /customer/login.');
      await page.goto(route);
      await expect(page).toHaveURL(/\/customer\/login$/);
    });
  }

  test('Customer cart shows the empty-cart state for a signed-in session', async ({
    page,
  }, testInfo) => {
    annotateExpected(
      testInfo,
      'An empty cart displays its empty state and menu link without calling the backend.',
    );
    await setCustomerSession(page);
    await page.goto('/customer/cart');
    await expect(page.getByRole('heading', { name: 'Your cart' })).toBeVisible();
    await expect(
      page.getByText('Your cart is waiting for something delicious.'),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Browse the menu' })).toHaveAttribute(
      'href',
      '/customer/menu',
    );
  });
});

test.describe('[FRONTEND] staff routes and forms', () => {
  test('Staff login page validates empty credentials locally', async ({ page }, testInfo) => {
    annotateExpected(
      testInfo,
      'Submitting an empty login form displays email and password validation without an API request.',
    );
    let apiRequests = 0;
    page.on('request', (request) => {
      if (request.url().startsWith('https://localhost:7102/api/')) apiRequests += 1;
    });

    await page.goto('/staff/login');
    await expect(page.getByRole('heading', { name: 'Staff sign in' })).toBeVisible();
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText('Enter a valid email address.')).toBeVisible();
    await expect(page.getByText('Password is required.')).toBeVisible();
    expect(apiRequests).toBe(0);
  });

  for (const route of ['/staff/menu', '/staff/categories', '/staff/orders']) {
    test(`Staff route ${route} redirects when unauthenticated`, async ({
      page,
    }, testInfo) => {
      annotateExpected(testInfo, 'Unauthenticated staff are redirected to /staff/login.');
      await page.goto(route);
      await expect(page).toHaveURL(/\/staff\/login$/);
    });
  }
});
