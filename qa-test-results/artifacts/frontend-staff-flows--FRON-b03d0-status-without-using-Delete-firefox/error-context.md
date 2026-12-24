# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: frontend\staff-flows.spec.ts >> [FRONTEND] staff menu, categories and order management >> Staff can update a synthetic order status without using Delete
- Location: tests\frontend\staff-flows.spec.ts:127:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('.order-card').filter({ hasText: 'QA-903' }).getByText('Confirmed', { exact: true })
Expected: visible
Error: strict mode violation: locator('.order-card').filter({ hasText: 'QA-903' }).getByText('Confirmed', { exact: true }) resolved to 2 elements:
    1) <span _ngcontent-ng-c3904631949="" class="status-badge confirmed"> Confirmed </span> aka locator('span').filter({ hasText: 'Confirmed' })
    2) <option value="Confirmed" _ngcontent-ng-c3904631949="">Confirmed</option> aka getByRole('combobox')

Call log:
  - Expect "toBeVisible" locator('.order-card').filter({ hasText: 'QA-903' }).getByText('Confirmed', { exact: true }) with timeout 5000ms
  - waiting for locator('.order-card').filter({ hasText: 'QA-903' }).getByText('Confirmed', { exact: true })

```

# Page snapshot

```yaml
- generic [ref=e4]:
  - generic [ref=e5]:
    - generic [ref=e6]:
      - heading "Manage Orders" [level=2] [ref=e7]
      - paragraph [ref=e8]: View and manage customer orders
    - button "↻ Refresh" [ref=e9] [cursor=pointer]
  - generic [ref=e10]: Order QA-903 updated successfully.
  - generic [ref=e12]:
    - generic [ref=e13]:
      - generic [ref=e14]:
        - heading "QA-903" [level=3] [ref=e15]
        - text: Jan 1, 2026, 5:30:00 PM
      - generic [ref=e16]: Confirmed
    - generic [ref=e17]:
      - heading "Customer Details" [level=4] [ref=e18]
      - paragraph [ref=e19]:
        - strong [ref=e20]: "Name:"
        - text: QA Customer
      - paragraph [ref=e21]:
        - strong [ref=e22]: "Address:"
        - text: 123 Test Street, Testville, Test State 123456
      - paragraph [ref=e23]:
        - strong [ref=e24]: "Order Type:"
        - text: Delivery
    - generic [ref=e25]:
      - heading "Ordered Items" [level=4] [ref=e26]
      - generic [ref=e27]:
        - generic [ref=e28]: 1 × QA Brownie
        - strong [ref=e29]: ₹180.00
    - generic [ref=e30]:
      - generic [ref=e31]:
        - generic [ref=e32]: Subtotal
        - generic [ref=e33]: ₹180.00
      - generic [ref=e34]:
        - generic [ref=e35]: GST
        - generic [ref=e36]: ₹32.40
      - generic [ref=e37]:
        - strong [ref=e38]: Total
        - strong [ref=e39]: ₹212.40
    - generic [ref=e40]:
      - heading "Update Order" [level=4] [ref=e41]
      - generic [ref=e42]: Status
      - combobox [ref=e43]:
        - option "Pending"
        - option "Confirmed" [selected]
        - option "Cancelled"
      - generic [ref=e44]: Staff Notes
      - textbox "Enter staff notes" [ref=e45]
      - generic [ref=e46]:
        - button "Update Order" [active] [ref=e47] [cursor=pointer]
        - button "Delete Order" [ref=e48] [cursor=pointer]
```

# Test source

```ts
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
  117 |     await expect(page.getByText('QA Beverages')).toBeVisible();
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
> 161 |     await expect(orderCard.getByText('Confirmed', { exact: true })).toBeVisible();
      |                                                                     ^ Error: expect(locator).toBeVisible() failed
  162 |   });
  163 | });
  164 | 
```