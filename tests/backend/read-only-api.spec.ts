import { annotateExpected, expect, test } from '../support/qa-fixtures';

const protectedGetCases = [
  ['/api/customer-auth/me', 'Customer profile'],
  ['/api/menu-items', 'Customer menu'],
  ['/api/menu-items/all', 'Staff menu'],
  ['/api/categories', 'Staff categories'],
  ['/api/categories/active', 'Active categories'],
  ['/api/Orders/customer/1', 'Customer order history'],
  ['/api/staff/attendance/me', 'Staff attendance'],
] as const;

test.describe('[BACKEND] local read-only API checks', () => {
  test('OpenAPI document responds and contains known API groups', async ({
    playwright,
  }, testInfo) => {
    annotateExpected(
      testInfo,
      'The local OpenAPI document returns HTTP 200 and describes customer auth, menu, categories, staff, and orders.',
    );
    const api = await playwright.request.newContext({ ignoreHTTPSErrors: true });
    try {
      const response = await api.get('https://localhost:7102/openapi/v1.json');
      testInfo.annotations.push({
        type: 'target-url',
        description: 'https://localhost:7102/openapi/v1.json',
      });
      expect(response.status()).toBe(200);
      const document = (await response.json()) as {
        paths?: Record<string, unknown>;
      };
      const paths = Object.keys(document.paths ?? {});
      for (const path of [
        '/api/customer-auth/login',
        '/api/menu-items',
        '/api/categories',
        '/api/staff/login',
        '/api/Orders',
      ]) {
        expect(paths).toContain(path);
      }
    } finally {
      await api.dispose();
    }
  });

  for (const [path, name] of protectedGetCases) {
    test(`${name} GET ${path} rejects missing authentication`, async ({
      playwright,
    }, testInfo) => {
      annotateExpected(testInfo, 'The endpoint returns HTTP 401 without a bearer token.');
      testInfo.annotations.push({
        type: 'target-url',
        description: `https://localhost:7102${path}`,
      });
      const api = await playwright.request.newContext({ ignoreHTTPSErrors: true });
      try {
        const response = await api.get(`https://localhost:7102${path}`);
        expect(response.status()).toBe(401);
      } finally {
        await api.dispose();
      }
    });
  }

  test('POST /api/Orders rejects an empty order without creating a record', async ({
    playwright,
  }, testInfo) => {
    annotateExpected(
      testInfo,
      'An empty order is rejected with HTTP 400 before any customer, menu, or order is written.',
    );
    testInfo.annotations.push({
      type: 'target-url',
      description: 'https://localhost:7102/api/Orders',
    });
    const api = await playwright.request.newContext({ ignoreHTTPSErrors: true });
    try {
      const response = await api.post('https://localhost:7102/api/Orders', {
        data: { customerId: -1, items: [] },
      });
      expect(response.status()).toBe(400);
      expect(await response.text()).toContain('Order must contain at least one item.');
    } finally {
      await api.dispose();
    }
  });

  test('PUT /api/Orders/{id}/status rejects an invalid status before updating', async ({
    playwright,
  }, testInfo) => {
    annotateExpected(
      testInfo,
      'An invalid status is rejected with HTTP 400 before a database read or order update.',
    );
    testInfo.annotations.push({
      type: 'target-url',
      description: 'https://localhost:7102/api/Orders/-1/status',
    });
    const api = await playwright.request.newContext({ ignoreHTTPSErrors: true });
    try {
      const response = await api.put(
        'https://localhost:7102/api/Orders/-1/status',
        { data: { status: 'NotAStatus', notes: '' } },
      );
      expect(response.status()).toBe(400);
      expect(await response.text()).toContain('Invalid status');
    } finally {
      await api.dispose();
    }
  });
});
