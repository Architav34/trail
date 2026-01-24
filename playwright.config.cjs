// @ts-check
const path = require('path');
const { defineConfig, devices } = require('@playwright/test');

require('dotenv').config({ path: path.resolve(__dirname, '.env') });
console.log(`✅ Loaded Qase ENV: PROJECT=${process.env.QASE_PROJECT_CODE}, TOKEN=${!!process.env.QASE_API_TOKEN}`);

// ✅ Enable Qase debug logs
process.env.DEBUG = 'qase:*';

try {
  require.resolve('playwright-qase-reporter');
  console.log('✅ Qase reporter is resolvable and ready for Playwright.');
} catch (e) {
  console.error('❌ Qase reporter not found!', e);
}

module.exports = defineConfig({
  testDir: './',
  testMatch: [
    /test\/e-applications\/.*\.js/,
    /test\/prod\/.*\.js/,
    /test\/odk\.js/,
    /test\/ODK\/xray\.js/,
    /test\/ODK\/second\.js/,
    /test\/ODK\/odk2\.js/,
    /test\/ODK\/new\.js/,
    /test\/ODK\/htmltag\.js/,
    /test\/ODK\/.*\.js/,
  ],

  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  reporter: [
    [
      'playwright-qase-reporter',
      {
        mode: 'testops',  // ✅ moved here
        debug: true,      // ✅ moved here
        testops: {
          api: {
            token: process.env.QASE_API_TOKEN,
          },
          project: process.env.QASE_PROJECT_CODE || 'DN',
          run: {
            complete: true,
            title: `CI Run - ${process.env.GITHUB_RUN_NUMBER || 'Local'}`,
          },
          uploadAttachments: true,
        },
      },
    ],
    ['list'],
    ['html'],
  ],

  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
