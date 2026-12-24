# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: backend\read-only-api.spec.ts >> [BACKEND] local read-only API checks >> Customer order history GET /api/Orders/customer/1 rejects missing authentication
- Location: tests\backend\read-only-api.spec.ts:48:5

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 401
Received: 200
```

# Test source

```ts
  1   | import { annotateExpected, expect, test } from '../support/qa-fixtures';
  2   | 
  3   | const protectedGetCases = [
  4   |   ['/api/customer-auth/me', 'Customer profile'],
  5   |   ['/api/menu-items', 'Customer menu'],
  6   |   ['/api/menu-items/all', 'Staff menu'],
  7   |   ['/api/categories', 'Staff categories'],
  8   |   ['/api/categories/active', 'Active categories'],
  9   |   ['/api/Orders/customer/1', 'Customer order history'],
  10  |   ['/api/staff/attendance/me', 'Staff attendance'],
  11  | ] as const;
  12  | 
  13  | test.describe('[BACKEND] local read-only API checks', () => {
  14  |   test('OpenAPI document responds and contains known API groups', async ({
  15  |     playwright,
  16  |   }, testInfo) => {
  17  |     annotateExpected(
  18  |       testInfo,
  19  |       'The local OpenAPI document returns HTTP 200 and describes customer auth, menu, categories, staff, and orders.',
  20  |     );
  21  |     const api = await playwright.request.newContext({ ignoreHTTPSErrors: true });
  22  |     try {
  23  |       const response = await api.get('https://localhost:7102/openapi/v1.json');
  24  |       testInfo.annotations.push({
  25  |         type: 'target-url',
  26  |         description: 'https://localhost:7102/openapi/v1.json',
  27  |       });
  28  |       expect(response.status()).toBe(200);
  29  |       const document = (await response.json()) as {
  30  |         paths?: Record<string, unknown>;
  31  |       };
  32  |       const paths = Object.keys(document.paths ?? {});
  33  |       for (const path of [
  34  |         '/api/customer-auth/login',
  35  |         '/api/menu-items',
  36  |         '/api/categories',
  37  |         '/api/staff/login',
  38  |         '/api/Orders',
  39  |       ]) {
  40  |         expect(paths).toContain(path);
  41  |       }
  42  |     } finally {
  43  |       await api.dispose();
  44  |     }
  45  |   });
  46  | 
  47  |   for (const [path, name] of protectedGetCases) {
  48  |     test(`${name} GET ${path} rejects missing authentication`, async ({
  49  |       playwright,
  50  |     }, testInfo) => {
  51  |       annotateExpected(testInfo, 'The endpoint returns HTTP 401 without a bearer token.');
  52  |       testInfo.annotations.push({
  53  |         type: 'target-url',
  54  |         description: `https://localhost:7102${path}`,
  55  |       });
  56  |       const api = await playwright.request.newContext({ ignoreHTTPSErrors: true });
  57  |       try {
  58  |         const response = await api.get(`https://localhost:7102${path}`);
> 59  |         expect(response.status()).toBe(401);
      |                                   ^ Error: expect(received).toBe(expected) // Object.is equality
  60  |       } finally {
  61  |         await api.dispose();
  62  |       }
  63  |     });
  64  |   }
  65  | 
  66  |   test('POST /api/Orders rejects an empty order without creating a record', async ({
  67  |     playwright,
  68  |   }, testInfo) => {
  69  |     annotateExpected(
  70  |       testInfo,
  71  |       'An empty order is rejected with HTTP 400 before any customer, menu, or order is written.',
  72  |     );
  73  |     testInfo.annotations.push({
  74  |       type: 'target-url',
  75  |       description: 'https://localhost:7102/api/Orders',
  76  |     });
  77  |     const api = await playwright.request.newContext({ ignoreHTTPSErrors: true });
  78  |     try {
  79  |       const response = await api.post('https://localhost:7102/api/Orders', {
  80  |         data: { customerId: -1, items: [] },
  81  |       });
  82  |       expect(response.status()).toBe(400);
  83  |       expect(await response.text()).toContain('Order must contain at least one item.');
  84  |     } finally {
  85  |       await api.dispose();
  86  |     }
  87  |   });
  88  | 
  89  |   test('PUT /api/Orders/{id}/status rejects an invalid status before updating', async ({
  90  |     playwright,
  91  |   }, testInfo) => {
  92  |     annotateExpected(
  93  |       testInfo,
  94  |       'An invalid status is rejected with HTTP 400 before a database read or order update.',
  95  |     );
  96  |     testInfo.annotations.push({
  97  |       type: 'target-url',
  98  |       description: 'https://localhost:7102/api/Orders/-1/status',
  99  |     });
  100 |     const api = await playwright.request.newContext({ ignoreHTTPSErrors: true });
  101 |     try {
  102 |       const response = await api.put(
  103 |         'https://localhost:7102/api/Orders/-1/status',
  104 |         { data: { status: 'NotAStatus', notes: '' } },
  105 |       );
  106 |       expect(response.status()).toBe(400);
  107 |       expect(await response.text()).toContain('Invalid status');
  108 |     } finally {
  109 |       await api.dispose();
  110 |     }
  111 |   });
  112 | });
  113 | 
```