import {
  annotateExpected,
  apiRoot,
  expect,
  mockLocalApi,
  qaCustomer,
  qaMenuItems,
  qaOrder,
  respondJson,
  setCustomerSession,
  test,
} from '../support/qa-fixtures';

test.describe('[FRONTEND] customer menu, cart, checkout and orders', () => {
  test('Menu category filter shows only the selected category', async ({
    page,
  }, testInfo) => {
    annotateExpected(
      testInfo,
      'Selecting a category requests its categoryId and displays only matching test menu items.',
    );
    const requestedCategoryIds: Array<string | null> = [];
    await setCustomerSession(page);
    await mockLocalApi(page, async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname === '/api/menu-items') {
        const categoryId = url.searchParams.get('categoryId');
        requestedCategoryIds.push(categoryId);
        const items =
          categoryId === null
            ? qaMenuItems
            : qaMenuItems.filter((item) => String(item.categoryId) === categoryId);
        await respondJson(route, items);
        return;
      }
      await route.fulfill({ status: 404, headers: { 'access-control-allow-origin': 'http://localhost:4201' } });
    });

    await page.goto('/customer/menu');
    await expect(page.getByRole('heading', { name: 'Find your new favourite.' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'QA Brownie' })).toBeVisible();
    await page.getByRole('button', { name: 'Drinks' }).click();
    await expect(page.getByRole('heading', { name: 'QA Iced Tea' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'QA Brownie' })).toHaveCount(0);
    expect(requestedCategoryIds).toContain('2');
  });

  test('Unavailable menu items are shown in gray and cannot be added to cart', async ({
    page,
  }, testInfo) => {
    annotateExpected(
      testInfo,
      'Unavailable items remain visible with a gray treatment and Unavailable label, while available items remain orderable.',
    );
    const unavailableItem = {
      ...qaMenuItems[0],
      id: 13,
      name: 'abc',
      basePrice: 1010,
      isAvailable: false,
    };
    await setCustomerSession(page);
    await mockLocalApi(page, async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname === '/api/menu-items') {
        await respondJson(route, [...qaMenuItems, unavailableItem]);
        return;
      }
      await route.fulfill({ status: 404, headers: { 'access-control-allow-origin': 'http://localhost:4201' } });
    });

    await page.goto('/customer/menu');

    await expect(
      page.getByRole('heading', { name: 'QA Brownie' }),
    ).toBeVisible();
    const unavailableCard = page
      .locator('.menu-card')
      .filter({ has: page.getByRole('heading', { name: 'abc' }) });
    await expect(unavailableCard).toBeVisible();
    await expect(unavailableCard).toHaveClass(/menu-card--unavailable/);
    await expect(unavailableCard).toHaveCSS(
      'background-color',
      'rgb(241, 240, 237)',
    );
    await expect(unavailableCard.locator('.availability')).toHaveText('UNAVAILABLE');
    await expect(unavailableCard.locator('.price')).toHaveText('₹1,010.00');
    await expect(unavailableCard.locator('.item-content h2')).toHaveCSS(
      'color',
      'rgb(105, 104, 101)',
    );
    await expect(unavailableCard.locator('.image-fallback')).toHaveCSS(
      'filter',
      'grayscale(1)',
    );
    await expect(
      unavailableCard.getByRole('button', { name: 'Unavailable' }),
    ).toBeDisabled();
    await expect(
      page.getByRole('button', { name: 'Ready to order' }).first(),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Ready to order' }).first().click();
    await expect(page).toHaveURL(/\/customer\/cart$/);
    await expect(page.getByRole('heading', { name: 'QA Brownie' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'abc' })).toHaveCount(0);
  });

  test('Ready to order leads through cart checkout to confirmation', async ({
    page,
  }, testInfo) => {
    annotateExpected(
      testInfo,
      'A product can be added, quantity changed, validated checkout submitted, and the mock API response shown as confirmation.',
    );
    let submittedOrder: Record<string, unknown> | undefined;
    await setCustomerSession(page);
    await mockLocalApi(page, async (route) => {
      const request = route.request();
      const url = new URL(request.url());

      if (url.pathname === '/api/menu-items' && request.method() === 'GET') {
        await respondJson(route, qaMenuItems);
        return;
      }
      if (url.pathname === '/api/customer-auth/me' && request.method() === 'GET') {
        await respondJson(route, qaCustomer);
        return;
      }
      if (url.pathname === '/api/Orders' && request.method() === 'POST') {
        submittedOrder = request.postDataJSON() as Record<string, unknown>;
        await respondJson(
          route,
          {
            ...qaOrder(501, 'Pending'),
            customerName: qaCustomer.name,
            orderNumber: 'QA-501',
            items: [
              {
                id: 5010,
                menuItemId: 11,
                itemName: 'QA Brownie',
                unitPrice: 180,
                quantity: 2,
                lineTotal: 360,
                specialInstructions: null,
                options: [],
              },
            ],
            subtotal: 360,
            tax: 64.8,
            total: 424.8,
          },
          201,
        );
        return;
      }

      await route.fulfill({ status: 404, headers: { 'access-control-allow-origin': 'http://localhost:4201' } });
    });

    await page.goto('/customer/menu');
    await page.getByRole('button', { name: 'Ready to order' }).first().click();
    await expect(page).toHaveURL(/\/customer\/cart$/);
    await expect(page.getByRole('heading', { name: 'QA Brownie' })).toBeVisible();
    await page.getByRole('button', { name: 'Increase quantity of QA Brownie' }).click();
    await page.getByLabel('Complete delivery address').fill('123 QA Test Street');
    await page.getByLabel('City').fill('Testville');
    await page.getByLabel('State').fill('Test State');
    await page.getByLabel('PIN code').fill('123456');
    await page.getByLabel(/Delivery instructions/).fill('Leave at the test desk');
    await page.getByRole('button', { name: 'Place order' }).click();

    await expect(page).toHaveURL(/\/customer\/order-confirmation$/);
    await expect(
      page.getByRole('heading', { name: 'Thank you, QA Customer!' }),
    ).toBeVisible();
    await expect(page.getByText('QA-501')).toBeVisible();
    expect(submittedOrder).toMatchObject({
      customerId: qaCustomer.id,
      fulfillmentType: 'Delivery',
      deliveryAddress: '123 QA Test Street, Testville, Test State 123456',
      items: [{ menuItemId: 11, quantity: 2 }],
    });
    expect(new URL(`${apiRoot}/Orders`).origin).toBe('https://localhost:7102');
  });

  test('Removing the only cart item returns to the empty-cart state', async ({
    page,
  }, testInfo) => {
    annotateExpected(
      testInfo,
      'Removing the only item clears the cart and shows the empty-cart state.',
    );
    await setCustomerSession(page);
    await mockLocalApi(page, async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname === '/api/menu-items') {
        await respondJson(route, qaMenuItems);
      } else {
        await route.fulfill({ status: 404, headers: { 'access-control-allow-origin': 'http://localhost:4201' } });
      }
    });

    await page.goto('/customer/menu');
    await page.getByRole('button', { name: 'Ready to order' }).first().click();
    await page.getByRole('button', { name: 'Remove QA Brownie from cart' }).click();
    await expect(
      page.getByText('Your cart is waiting for something delicious.'),
    ).toBeVisible();
  });

  test('Order history uses the signed-in customer ID and renders all status labels', async ({
    page,
  }, testInfo) => {
    annotateExpected(
      testInfo,
      'The profile ID is used in the customer-scoped GET route and Pending, Confirmed, and Cancelled orders render.',
    );
    let requestedUrl = '';
    await setCustomerSession(page);
    await mockLocalApi(page, async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname === '/api/customer-auth/me') {
        await respondJson(route, qaCustomer);
        return;
      }
      if (url.pathname === `/api/Orders/customer/${qaCustomer.id}`) {
        requestedUrl = url.pathname;
        await respondJson(route, [
          qaOrder(601, 'Pending'),
          qaOrder(602, 'Confirmed'),
          qaOrder(603, 'Cancelled'),
        ]);
        return;
      }
      await route.fulfill({ status: 404, headers: { 'access-control-allow-origin': 'http://localhost:4201' } });
    });

    await page.goto('/customer/orders');
    await expect(page.getByRole('heading', { name: 'My Orders' })).toBeVisible();
    await expect(page.getByText('Pending', { exact: true })).toBeVisible();
    await expect(page.getByText('Confirmed', { exact: true })).toBeVisible();
    await expect(page.getByText('Cancelled', { exact: true })).toBeVisible();
    await expect(page.getByText('QA Brownie').first()).toBeVisible();
    expect(requestedUrl).toBe(`/api/Orders/customer/${qaCustomer.id}`);
  });
});
