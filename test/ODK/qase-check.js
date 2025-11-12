import { test, expect } from '@playwright/test';
import { qase } from 'playwright-qase-reporter';

test('Qase integration check', async ({ page }) => {
  qase.id(6); // any valid test case ID from your Qase project (e.g., DN-6)
  await page.goto('https://example.com');
  await expect(page).toHaveTitle(/Example Domain/);
});
