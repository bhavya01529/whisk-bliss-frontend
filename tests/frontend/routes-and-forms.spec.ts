import {
  annotateExpected,
  expect,
  mockLocalApi,
  respondJson,
  setCustomerSession,
  test,
} from '../support/qa-fixtures';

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
  test('Staff login still submits credentials and opens the staff menu', async ({
    page,
  }) => {
    let loginPayload: Record<string, unknown> | undefined;
    await mockLocalApi(page, async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.pathname === '/api/staff/login' && request.method() === 'POST') {
        loginPayload = request.postDataJSON() as Record<string, unknown>;
        await respondJson(route, {
          accessToken: 'qa-staff-token',
          tokenType: 'Bearer',
          expiresAtUtc: '2099-01-01T00:00:00Z',
          staff: {
            id: 920,
            staffId: 'WB920',
            displayName: 'QA Staff',
            email: 'qa.staff@example.invalid',
            phoneNumber: '5550100',
            isActive: true,
          },
        });
      } else if (url.pathname === '/api/menu-items/all') {
        await respondJson(route, []);
      } else if (url.pathname === '/api/categories/active') {
        await respondJson(route, []);
      } else {
        await route.fulfill({
          status: 404,
          headers: { 'access-control-allow-origin': 'http://localhost:4201' },
        });
      }
    });

    await page.goto('/staff/login');
    await page.getByLabel('Email').fill('qa.staff@example.invalid');
    await page.getByLabel('Password').fill('TestPassword1!');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page).toHaveURL(/\/staff\/menu$/);
    expect(loginPayload).toEqual({
      email: 'qa.staff@example.invalid',
      password: 'TestPassword1!',
    });
  });

  test('Staff can register through the existing staff endpoint', async ({
    page,
  }, testInfo) => {
    annotateExpected(
      testInfo,
      'The login-page link opens registration and submits the DTO fields to POST /api/staff.',
    );
    let registrationPayload: Record<string, unknown> | undefined;
    await mockLocalApi(page, async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.pathname === '/api/staff' && request.method() === 'POST') {
        registrationPayload = request.postDataJSON() as Record<string, unknown>;
        await respondJson(
          route,
          {
            id: 921,
            staffId: 'WB921',
            displayName: 'QA Staff',
            email: 'qa.staff@example.invalid',
            phoneNumber: '5550100',
            isActive: true,
          },
          201,
        );
      } else {
        await route.fulfill({
          status: 404,
          headers: { 'access-control-allow-origin': 'http://localhost:4201' },
        });
      }
    });

    await page.goto('/staff/login');
    const registrationPrompt = page.locator('.register-link');
    const registrationLink = page.getByRole('link', {
      name: 'Create staff account',
    });
    await expect(registrationLink).toBeVisible();
    await expect(registrationPrompt).toHaveCSS('color', 'rgb(116, 103, 95)');
    await expect(registrationPrompt).toHaveCSS('text-align', 'center');
    await expect(registrationLink).toHaveCSS('color', 'rgb(86, 59, 46)');
    await expect(registrationLink).toHaveCSS('font-weight', '700');
    await expect(registrationLink).toHaveCSS('text-decoration-line', 'underline');
    await registrationLink.click();
    await expect(
      page.getByRole('heading', { name: 'Create staff account' }),
    ).toBeVisible();

    await page.getByLabel('Full name').fill('QA Staff');
    await page.getByLabel('Email', { exact: true }).fill('qa.staff@example.invalid');
    await page.getByLabel('Phone number').fill('5550100');
    await page.getByLabel('Password').fill('TestPassword1!');
    await page.getByRole('button', { name: 'Create staff account' }).click();

    await expect(
      page.getByRole('status').getByText(/Staff account created successfully/),
    ).toBeVisible();
    expect(registrationPayload).toEqual({
      displayName: 'QA Staff',
      email: 'qa.staff@example.invalid',
      phoneNumber: '5550100',
      password: 'TestPassword1!',
    });
  });

  test('Staff registration displays the existing API error response', async ({
    page,
  }) => {
    await mockLocalApi(page, async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.pathname === '/api/staff' && request.method() === 'POST') {
        await respondJson(route, { message: 'This email is already created.' }, 409);
      } else {
        await route.fulfill({
          status: 404,
          headers: { 'access-control-allow-origin': 'http://localhost:4201' },
        });
      }
    });

    await page.goto('/staff/login');
    await page.getByRole('link', { name: 'Create staff account' }).click();
    await page.getByLabel('Full name').fill('QA Staff');
    await page.getByLabel('Email', { exact: true }).fill('qa.staff@example.invalid');
    await page.getByLabel('Phone number').fill('5550100');
    await page.getByLabel('Password').fill('TestPassword1!');
    await page.getByRole('button', { name: 'Create staff account' }).click();

    await expect(page.getByRole('alert')).toHaveText(
      'This email is already created.',
    );
  });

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
