# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: frontend\staff-flows.spec.ts >> [FRONTEND] staff menu, categories and order management >> Staff category create, edit, and delete work against isolated in-memory fixtures
- Location: tests\frontend\staff-flows.spec.ts:47:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('QA Beverages')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('QA Beverages') with timeout 5000ms
  - waiting for getByText('QA Beverages')

```

```yaml
- main:
  - paragraph: WHISK & BLISS · STAFF
  - heading "Categories" [level=1]
  - navigation:
    - link "Back to menu":
      - /url: /staff/menu
    - button "Add category"
  - alert: Could not save the category.
  - heading "Update category" [level=2]
  - text: Category name
  - textbox "Category name": QA Beverages
  - text: Description (optional)
  - textbox "Description (optional)"
  - text: Display order
  - spinbutton "Display order": "0"
  - checkbox "Active (available in menu item dropdown)" [checked]
  - text: Active (available in menu item dropdown)
  - button "Save changes"
  - button "Cancel"
  - region "Category list":
    - article:
      - paragraph: Order 1 · ID 901
      - heading "QA Bakery" [level=2]
      - paragraph: Test category
      - paragraph: Active
      - button "Edit"
      - button "Delete"
    - article:
      - paragraph: Order 0 · ID 902
      - heading "QA Drinks" [level=2]
      - paragraph: No description
      - paragraph: Active
      - button "Edit"
      - button "Delete"
```

# Test source

```ts
  17  |       'The staff menu renders, its create form validates locally, and Manage Orders navigates to the order page.',
  18  |     );
  19  |     await setStaffSession(page);
  20  |     await mockLocalApi(page, async (route) => {
  21  |       const url = new URL(route.request().url());
  22  |       if (url.pathname === '/api/menu-items/all') {
  23  |         await respondJson(route, []);
  24  |       } else if (url.pathname === '/api/categories/active') {
  25  |         await respondJson(route, [{ id: 1, name: 'QA Bakery' }]);
  26  |       } else if (url.pathname === '/api/orders') {
  27  |         await respondJson(route, []);
  28  |       } else {
  29  |         await route.fulfill({ status: 404, headers: { 'access-control-allow-origin': 'http://localhost:4201' } });
  30  |       }
  31  |     });
  32  | 
  33  |     await page.goto('/staff/menu');
  34  |     await expect(page.getByRole('heading', { name: 'Menu items' })).toBeVisible();
  35  |     await page.getByRole('button', { name: 'Add menu item' }).click();
  36  |     await page.getByRole('button', { name: 'Create item' }).click();
  37  |     await expect(
  38  |       page.getByText('Name is required and must be at least 2 characters.'),
  39  |     ).toBeVisible();
  40  |     await expect(page.getByText('Choose a category.')).toBeVisible();
  41  |     await page.getByRole('button', { name: 'Cancel' }).click();
  42  |     await page.getByRole('link', { name: 'Manage Orders' }).click();
  43  |     await expect(page).toHaveURL(/\/staff\/orders$/);
  44  |     await expect(page.getByText('No orders found.')).toBeVisible();
  45  |   });
  46  | 
  47  |   test('Staff category create, edit, and delete work against isolated in-memory fixtures', async ({
  48  |     page,
  49  |   }, testInfo) => {
  50  |     annotateExpected(
  51  |       testInfo,
  52  |       'Category UI CRUD sends expected requests and mutates only a Playwright in-memory fixture, never SQL Server.',
  53  |     );
  54  |     let categories: Array<{
  55  |       id: number;
  56  |       name: string;
  57  |       description: string | null;
  58  |       sortOrder: number;
  59  |       isActive: boolean;
  60  |     }> = [
  61  |       {
  62  |         id: 901,
  63  |         name: 'QA Bakery',
  64  |         description: 'Test category',
  65  |         sortOrder: 1,
  66  |         isActive: true,
  67  |       },
  68  |     ];
  69  |     const methods: string[] = [];
  70  |     await setStaffSession(page);
  71  |     page.on('dialog', (dialog) => dialog.accept());
  72  |     await mockLocalApi(page, async (route) => {
  73  |       const request = route.request();
  74  |       const url = new URL(request.url());
  75  |       methods.push(`${request.method()} ${url.pathname}`);
  76  | 
  77  |       if (url.pathname !== '/api/categories') {
  78  |         await route.fulfill({ status: 404, headers: { 'access-control-allow-origin': 'http://localhost:4201' } });
  79  |         return;
  80  |       }
  81  |       if (request.method() === 'GET') {
  82  |         await respondJson(route, categories);
  83  |       } else if (request.method() === 'POST') {
  84  |         const body = request.postDataJSON() as Omit<(typeof categories)[number], 'id'>;
  85  |         categories = [...categories, { ...body, id: 902 }];
  86  |         await respondJson(route, categories[1], 201);
  87  |       } else if (request.method() === 'PUT') {
  88  |         const id = Number(url.pathname.split('/').pop());
  89  |         const body = request.postDataJSON() as Omit<(typeof categories)[number], 'id'>;
  90  |         categories = categories.map((category) =>
  91  |           category.id === id ? { ...body, id } : category,
  92  |         );
  93  |         await respondJson(route, categories.find((category) => category.id === id));
  94  |       } else if (request.method() === 'DELETE') {
  95  |         const id = Number(url.pathname.split('/').pop());
  96  |         categories = categories.filter((category) => category.id !== id);
  97  |         await route.fulfill({
  98  |           status: 204,
  99  |           headers: { 'access-control-allow-origin': 'http://localhost:4201' },
  100 |         });
  101 |       } else {
  102 |         await route.fulfill({ status: 405 });
  103 |       }
  104 |     });
  105 | 
  106 |     await page.goto('/staff/categories');
  107 |     await expect(page.getByRole('heading', { name: 'Categories' })).toBeVisible();
  108 |     await page.getByRole('button', { name: 'Add category' }).click();
  109 |     await page.getByLabel('Category name').fill('QA Drinks');
  110 |     await page.getByRole('button', { name: 'Create category' }).click();
  111 |     await expect(page.getByText('QA Drinks')).toBeVisible();
  112 | 
  113 |     const categoryCard = page.locator('.category-card').filter({ hasText: 'QA Drinks' });
  114 |     await categoryCard.getByRole('button', { name: 'Edit' }).click();
  115 |     await page.getByLabel('Category name').fill('QA Beverages');
  116 |     await page.getByRole('button', { name: 'Save changes' }).click();
> 117 |     await expect(page.getByText('QA Beverages')).toBeVisible();
      |                                                  ^ Error: expect(locator).toBeVisible() failed
  118 | 
  119 |     const updatedCard = page.locator('.category-card').filter({ hasText: 'QA Beverages' });
  120 |     await updatedCard.getByRole('button', { name: 'Delete' }).click();
  121 |     await expect(page.getByText('QA Beverages')).toHaveCount(0);
  122 |     expect(methods).toContain('POST /api/categories');
  123 |     expect(methods).toContain('PUT /api/categories/902');
  124 |     expect(methods).toContain('DELETE /api/categories/902');
  125 |   });
  126 | 
  127 |   test('Staff can update a synthetic order status without using Delete', async ({
  128 |     page,
  129 |   }, testInfo) => {
  130 |     annotateExpected(
  131 |       testInfo,
  132 |       'Staff order status update sends PUT for a synthetic order fixture; no real backend order is read or changed.',
  133 |     );
  134 |     let order = qaOrder(903, 'Pending');
  135 |     let updatePayload: unknown;
  136 |     await setStaffSession(page);
  137 |     await mockLocalApi(page, async (route) => {
  138 |       const request = route.request();
  139 |       const url = new URL(request.url());
  140 |       if (url.pathname === '/api/orders' && request.method() === 'GET') {
  141 |         await respondJson(route, [order]);
  142 |       } else if (
  143 |         url.pathname === '/api/orders/903/status' &&
  144 |         request.method() === 'PUT'
  145 |       ) {
  146 |         updatePayload = request.postDataJSON();
  147 |         order = { ...order, ...(updatePayload as object), status: 'Confirmed' };
  148 |         await respondJson(route, order);
  149 |       } else {
  150 |         await route.fulfill({ status: 404, headers: { 'access-control-allow-origin': 'http://localhost:4201' } });
  151 |       }
  152 |     });
  153 | 
  154 |     await page.goto('/staff/orders');
  155 |     await expect(page.getByRole('heading', { name: 'Manage Orders' })).toBeVisible();
  156 |     const orderCard = page.locator('.order-card').filter({ hasText: 'QA-903' });
  157 |     await orderCard.getByRole('combobox').selectOption('Confirmed');
  158 |     await orderCard.getByRole('button', { name: 'Update Order' }).click();
  159 |     await expect(page.getByText('Order QA-903 updated successfully.')).toBeVisible();
  160 |     expect(updatePayload).toEqual({ status: 'Confirmed', notes: '' });
  161 |     await expect(orderCard.getByText('Confirmed', { exact: true })).toBeVisible();
  162 |   });
  163 | });
  164 | 
```