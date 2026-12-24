import { test } from '../support/qa-fixtures';

test.describe('[BACKEND] database and external-service actions', () => {
  test('[BLOCKED] Customer registration and OTP delivery', async () => {
    test.skip(
      true,
      'BLOCKED: registration persists a customer and sends an email OTP; no isolated test database or QA mailbox is configured.',
    );
  });

  test('[BLOCKED] Successful Customer OTP login', async () => {
    test.skip(
      true,
      'BLOCKED: login requires a QA customer and a fresh email OTP; credentials and OTP access are not configured.',
    );
  });

  test('[BLOCKED] Successful Staff login and attendance lifecycle', async () => {
    test.skip(
      true,
      'BLOCKED: successful Staff login writes attendance; no isolated test database or QA Staff credentials are configured.',
    );
  });

  test('[BLOCKED] Real category CRUD and menu-item CRUD', async () => {
    test.skip(
      true,
      'BLOCKED: these actions mutate SQL Server data; the running API database target is not confirmed as isolated.',
    );
  });

  test('[BLOCKED] Real order creation, status update, and deletion', async () => {
    test.skip(
      true,
      'BLOCKED: these actions create or modify customer orders; no isolated test database or disposable QA order exists. Existing orders will not be read, changed, or deleted.',
    );
  });

  test('[BLOCKED] GET all orders and GET order by ID', async () => {
    test.skip(
      true,
      'BLOCKED: these unscoped endpoints could return real customer data; no isolated test database is confirmed.',
    );
  });
});
