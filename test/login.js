import { test, expect } from '@playwright/test';

test('Login to bnrc2.bihar.gov.in', async ({ page }) => {
  await page.goto('https://bnrc2.bihar.gov.in/home');

  // Select user type
  await page.selectOption('select[name="user_type"]', 'officer');

  // Enter username and password
  await page.fill('input[name="username"]', 'SECT_9597');
  await page.fill('input[name="password"]', '123456');

  // Enter captcha
  await page.fill('input[name="captcha"]', '1');

  // Click the login button
  await page.click('button[type="submit"]');

  // Add assertions here to verify successful login, if applicable
});