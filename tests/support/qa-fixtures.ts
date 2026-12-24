import {
  test as base,
  expect,
  type Page,
  type Route,
  type TestInfo,
} from '@playwright/test';

export const apiRoot = 'https://localhost:7102/api';

const corsHeaders = {
  'access-control-allow-origin': 'http://localhost:4201',
  'access-control-allow-headers': 'authorization,content-type',
  'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS',
};

export const test = base.extend<{ browserDiagnostics: void }>({
  browserDiagnostics: [
    async ({ page }, use, testInfo) => {
      const consoleErrors: string[] = [];
      const failedRequests: string[] = [];

      page.on('console', (message) => {
        if (message.type() === 'error') {
          consoleErrors.push(message.text());
        }
      });
      page.on('requestfailed', (request) => {
        failedRequests.push(
          `${request.method()} ${request.url()}: ${request.failure()?.errorText ?? 'failed'}`,
        );
      });

      await use();

      testInfo.annotations.push({
        type: 'page-url',
        description: page.url(),
      });
      testInfo.annotations.push({
        type: 'browser-console-errors',
        description: consoleErrors.length ? consoleErrors.join('\n') : 'none',
      });
      testInfo.annotations.push({
        type: 'failed-network-requests',
        description: failedRequests.length ? failedRequests.join('\n') : 'none',
      });

      if (consoleErrors.length || failedRequests.length) {
        await testInfo.attach('browser-diagnostics', {
          body: Buffer.from(JSON.stringify({ consoleErrors, failedRequests }, null, 2)),
          contentType: 'application/json',
        });
      }
    },
    { auto: true },
  ],
});

export { expect };

export function annotateExpected(testInfo: TestInfo, description: string): void {
  testInfo.annotations.push({ type: 'expected', description });
}

export async function setCustomerSession(page: Page): Promise<void> {
  await page.addInitScript(() => {
    sessionStorage.setItem('customerAccessToken', 'ui-only-customer-token');
    sessionStorage.setItem(
      'customerAccessTokenExpiresAtUtc',
      new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    );
  });
}

export async function setStaffSession(page: Page): Promise<void> {
  await page.addInitScript(() => {
    sessionStorage.setItem('staffAccessToken', 'ui-only-staff-token');
  });
}

export async function mockLocalApi(
  page: Page,
  handler: (route: Route) => Promise<void>,
): Promise<void> {
  await page.route('https://localhost:7102/**', async (route) => {
    if (route.request().method() === 'OPTIONS') {
      await route.fulfill({ status: 204, headers: corsHeaders });
      return;
    }

    await handler(route);
  });
}

export async function respondJson(
  route: Route,
  data: unknown,
  status = 200,
): Promise<void> {
  await route.fulfill({
    status,
    headers: {
      ...corsHeaders,
      'content-type': 'application/json',
    },
    body: JSON.stringify(data),
  });
}

export const qaCustomer = {
  id: 73,
  name: 'QA Customer',
  email: 'qa.customer@example.invalid',
  phoneNo: '+15555550173',
  createdAt: '2026-01-01T00:00:00Z',
};

export const qaMenuItems = [
  {
    id: 11,
    categoryId: 1,
    categoryName: 'Bakery',
    name: 'QA Brownie',
    description: 'A test-only menu item.',
    basePrice: 180,
    imageUrl: null,
    isAvailable: true,
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: null,
  },
  {
    id: 12,
    categoryId: 2,
    categoryName: 'Drinks',
    name: 'QA Iced Tea',
    description: 'A test-only drink.',
    basePrice: 90,
    imageUrl: null,
    isAvailable: true,
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: null,
  },
];

export function qaOrder(
  id: number,
  status: string,
  itemName = 'QA Brownie',
): Record<string, unknown> {
  return {
    id,
    orderNumber: `QA-${id}`,
    customerId: qaCustomer.id,
    customerName: qaCustomer.name,
    address: '123 Test Street, Testville, Test State 123456',
    createdAt: '2026-01-01T12:00:00Z',
    pickupTime: null,
    fulfillmentType: 'Delivery',
    deliveryInstructions: null,
    status,
    subtotal: 180,
    tax: 32.4,
    total: 212.4,
    notes: null,
    items: [
      {
        id: id * 10,
        menuItemId: 11,
        itemName,
        unitPrice: 180,
        quantity: 1,
        lineTotal: 180,
        specialInstructions: null,
        options: [],
      },
    ],
  };
}
