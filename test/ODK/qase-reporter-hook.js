// ✅ Force-load Qase reporter when Playwright starts
try {
  const { PlaywrightQaseReporter } = require('playwright-qase-reporter');
  console.log('[Qase] Reporter explicitly loaded via hook.');
} catch (err) {
  console.error('[Qase] Reporter hook failed:', err);
}
