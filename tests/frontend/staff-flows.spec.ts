import {
  annotateExpected,
  expect,
  mockLocalApi,
  qaOrder,
  respondJson,
  setStaffSession,
  test,
} from '../support/qa-fixtures';

test.describe('[FRONTEND] staff menu, categories and order management', () => {
  test('Staff menu form validates missing fields and links to orders', async ({
    page,
  }, testInfo) => {
    annotateExpected(
      testInfo,
      'The staff menu renders, its create form validates locally, and Manage Orders navigates to the order page.',
    );
    await setStaffSession(page);
    await mockLocalApi(page, async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname === '/api/menu-items/all') {
        await respondJson(route, []);
      } else if (url.pathname === '/api/categories/active') {
        await respondJson(route, [{ id: 1, name: 'QA Bakery' }]);
      } else if (url.pathname === '/api/orders') {
        await respondJson(route, []);
      } else {
        await route.fulfill({ status: 404, headers: { 'access-control-allow-origin': 'http://localhost:4201' } });
      }
    });

    await page.goto('/staff/menu');
    await expect(page.getByRole('heading', { name: 'Menu items' })).toBeVisible();
    await page.getByRole('button', { name: 'Add menu item' }).click();
    await page.getByRole('button', { name: 'Create item' }).click();
    await expect(
      page.getByText('Name is required and must be at least 2 characters.'),
    ).toBeVisible();
    await expect(page.getByText('Choose a category.')).toBeVisible();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await page.getByRole('link', { name: 'Manage Orders' }).click();
    await expect(page).toHaveURL(/\/staff\/orders$/);
    await expect(page.getByText('No orders found.')).toBeVisible();
  });

  test('Staff category create, edit, and delete work against isolated in-memory fixtures', async ({
    page,
  }, testInfo) => {
    annotateExpected(
      testInfo,
      'Category UI CRUD sends expected requests and mutates only a Playwright in-memory fixture, never SQL Server.',
    );
    let categories: Array<{
      id: number;
      name: string;
      description: string | null;
      sortOrder: number;
      isActive: boolean;
    }> = [
      {
        id: 901,
        name: 'QA Bakery',
        description: 'Test category',
        sortOrder: 1,
        isActive: true,
      },
    ];
    const methods: string[] = [];
    await setStaffSession(page);
    page.on('dialog', (dialog) => dialog.accept());
    await mockLocalApi(page, async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      methods.push(`${request.method()} ${url.pathname}`);

      if (url.pathname !== '/api/categories') {
        await route.fulfill({ status: 404, headers: { 'access-control-allow-origin': 'http://localhost:4201' } });
        return;
      }
      if (request.method() === 'GET') {
        await respondJson(route, categories);
      } else if (request.method() === 'POST') {
        const body = request.postDataJSON() as Omit<(typeof categories)[number], 'id'>;
        categories = [...categories, { ...body, id: 902 }];
        await respondJson(route, categories[1], 201);
      } else if (request.method() === 'PUT') {
        const id = Number(url.pathname.split('/').pop());
        const body = request.postDataJSON() as Omit<(typeof categories)[number], 'id'>;
        categories = categories.map((category) =>
          category.id === id ? { ...body, id } : category,
        );
        await respondJson(route, categories.find((category) => category.id === id));
      } else if (request.method() === 'DELETE') {
        const id = Number(url.pathname.split('/').pop());
        categories = categories.filter((category) => category.id !== id);
        await route.fulfill({
          status: 204,
          headers: { 'access-control-allow-origin': 'http://localhost:4201' },
        });
      } else {
        await route.fulfill({ status: 405 });
      }
    });

    await page.goto('/staff/categories');
    await expect(page.getByRole('heading', { name: 'Categories' })).toBeVisible();
    await page.getByRole('button', { name: 'Add category' }).click();
    await page.getByLabel('Category name').fill('QA Drinks');
    await page.getByRole('button', { name: 'Create category' }).click();
    await expect(page.getByText('QA Drinks')).toBeVisible();

    const categoryCard = page.locator('.category-card').filter({ hasText: 'QA Drinks' });
    await categoryCard.getByRole('button', { name: 'Edit' }).click();
    await page.getByLabel('Category name').fill('QA Beverages');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText('QA Beverages')).toBeVisible();

    const updatedCard = page.locator('.category-card').filter({ hasText: 'QA Beverages' });
    await updatedCard.getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByText('QA Beverages')).toHaveCount(0);
    expect(methods).toContain('POST /api/categories');
    expect(methods).toContain('PUT /api/categories/902');
    expect(methods).toContain('DELETE /api/categories/902');
  });

  test('Staff can update a synthetic order status without using Delete', async ({
    page,
  }, testInfo) => {
    annotateExpected(
      testInfo,
      'Staff order status update sends PUT for a synthetic order fixture; no real backend order is read or changed.',
    );
    let order = qaOrder(903, 'Pending');
    let updatePayload: unknown;
    await setStaffSession(page);
    await mockLocalApi(page, async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.pathname === '/api/orders' && request.method() === 'GET') {
        await respondJson(route, [order]);
      } else if (
        url.pathname === '/api/orders/903/status' &&
        request.method() === 'PUT'
      ) {
        updatePayload = request.postDataJSON();
        order = { ...order, ...(updatePayload as object), status: 'Confirmed' };
        await respondJson(route, order);
      } else {
        await route.fulfill({ status: 404, headers: { 'access-control-allow-origin': 'http://localhost:4201' } });
      }
    });

    await page.goto('/staff/orders');
    await expect(page.getByRole('heading', { name: 'Manage Orders' })).toBeVisible();
    const orderCard = page.locator('.order-card').filter({ hasText: 'QA-903' });
    await orderCard.getByRole('combobox').selectOption('Confirmed');
    await orderCard.getByRole('button', { name: 'Update Order' }).click();
    await expect(page.getByText('Order QA-903 updated successfully.')).toBeVisible();
    expect(updatePayload).toEqual({ status: 'Confirmed', notes: '' });
    await expect(orderCard.getByText('Confirmed', { exact: true })).toBeVisible();
  });
});
