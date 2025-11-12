import { test, expect } from '@playwright/test';

test('TC_ODK_10: Verify HTML tags are not displayed in ODK form (full scan & report)', async ({ page }) => {
  // 1️⃣ Open the ODK form
  await page.goto('https://sangrahiuat.piramalswasthya.org/-/single/JnDocVcnqt0L8NfA65aSBgpYFexezu9?st=YjtDgr6N!3EHD63usOiWyYKEnoXtF9aqnQO5JdlsSHWXjzuV9Mne0n3hHkTbT5Ae');

  const form = page.locator('form');
  await expect(form).toBeVisible({ timeout: 15000 });

  // 2️⃣ Get all text-containing elements
  const textElements = form.locator('label, span, p, h1, h2, h3');
  const count = await textElements.count();
  

  let htmlTagFound = false;
  const issues = [];

  for (let i = 0; i < count; i++) {
    const element = textElements.nth(i);

    // Scroll element into view to ensure all text is loaded
    await element.scrollIntoViewIfNeeded();
    await page.waitForTimeout(50); // short pause for smooth scroll

    if (await element.isVisible()) {
      const visibleText = (await element.innerText()).trim();

      // Detect raw HTML tags in visible text
      if (/[<>]/.test(visibleText)) {
        htmlTagFound = true;
        issues.push({ element: visibleText });
      }
    }
  }

  // 3️⃣ Attach full details to HTML report
  if (issues.length > 0) {
    await test.info().attach('Detected HTML tags', {
      body: JSON.stringify(issues, null, 2),
      contentType: 'application/json',
    });
  }

  // 4️⃣ Clean console output
  if (!htmlTagFound) {
    console.log('✅ PASS: No raw HTML tags are visible in the ODK form.');
  } else {
    console.log('❌ FAIL: Raw HTML tags detected in the following fields:');
    issues.forEach((i, idx) => console.log(`${idx + 1}. ${i.element}`));
  }

  // 5️⃣ Fail the test properly in Playwright
  expect(htmlTagFound, 'HTML tags should not be visible in the form').toBe(false);
});
