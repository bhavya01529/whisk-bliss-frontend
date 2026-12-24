import { annotateExpected, expect, test } from '../support/qa-fixtures';

const isolatedQaBackendConfigured =
  process.env.QA_TEST_DATABASE_CONFIRMED === 'true' &&
  Boolean(process.env.QA_TEST_API_BASE_URL);

test.describe('[INTEGRATION] live authentication and checkout', () => {
  test('[BLOCKED] Customer OTP login against the live API', async ({ page }, testInfo) => {
    test.skip(
      !isolatedQaBackendConfigured ||
        process.env.QA_ALLOW_EMAIL_OTP !== 'true' ||
        !process.env.QA_CUSTOMER_PHONE ||
        !process.env.QA_CUSTOMER_OTP,
      'BLOCKED: requires an isolated QA API/database, an explicitly allowed QA mailbox, customer phone, and fresh OTP.',
    );
    annotateExpected(
      testInfo,
      'Customer login obtains a real customer JWT and navigates to the Customer menu.',
    );
    await page.goto('/customer/login');
    await page.getByLabel('Mobile number').fill(process.env.QA_CUSTOMER_PHONE!);
    await page.getByRole('button', { name: 'Send sign-in code' }).click();
    await expect(page.getByText(/login code will be sent/i)).toBeVisible();
    await page.getByLabel('Verification code').fill(process.env.QA_CUSTOMER_OTP!);
    await page.getByRole('button', { name: 'Verify and view menu' }).click();
    await expect(page).toHaveURL(/\/customer\/menu$/);
  });

  test('[BLOCKED] Staff login and logout against the live API', async ({ page }, testInfo) => {
    test.skip(
      !isolatedQaBackendConfigured ||
        process.env.QA_ALLOW_ATTENDANCE_MUTATION !== 'true' ||
        !process.env.QA_STAFF_EMAIL ||
        !process.env.QA_STAFF_PASSWORD,
      'BLOCKED: requires an isolated QA API/database, explicit permission to create/close attendance, and QA Staff credentials.',
    );
    annotateExpected(
      testInfo,
      'Valid QA Staff credentials establish a session; logout closes the QA attendance session.',
    );
    await page.goto('/staff/login');
    await page.getByLabel('Email').fill(process.env.QA_STAFF_EMAIL!);
    await page.getByLabel('Password').fill(process.env.QA_STAFF_PASSWORD!);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/staff\/menu$/);
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/staff\/login$/);
  });

  test('[BLOCKED] Live Customer checkout and order-history integration', async () => {
    test.skip(
      !isolatedQaBackendConfigured ||
        process.env.QA_ALLOW_ORDER_MUTATION !== 'true',
      'BLOCKED: requires a verified isolated QA SQL Server database and explicit permission to create a disposable order.',
    );
  });
});
