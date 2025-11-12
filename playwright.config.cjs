// @ts-check
const path = require('path');
const { defineConfig, devices } = require('@playwright/test');

require('dotenv').config({ path: path.resolve(__dirname, '.env') });
console.log(`✅ Loaded Qase ENV: PROJECT=${process.env.QASE_PROJECT_CODE}, TOKEN=${!!process.env.QASE_API_TOKEN}`);


// ✅ Enable Qase debug logs (you can remove later)
process.env.DEBUG = 'qase:*';
try {
  require.resolve('playwright-qase-reporter');
  console.log('✅ Qase reporter is resolvable and ready for Playwright.');
  // @ts-ignore
  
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
    ///test\/qase-check\.js/,
  ],

  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  /* ✅ Qase + HTML reporters */
reporter: [
    [
      'playwright-qase-reporter',
      {
        testops: {
          api: {
            token: process.env.QASE_API_TOKEN, // ✅ correct new key
          },
          project: process.env.QASE_PROJECT_CODE , // ✅ correct new key
          run: {
            complete: true, // ✅ auto-close run
            title: `Playwright Test Run - ${new Date().toLocaleString()}`,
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
