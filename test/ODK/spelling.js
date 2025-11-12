import { test, expect } from '@playwright/test';
import SpellChecker from 'simple-spellchecker';

test('ODK form spell/grammar check headless', async ({ page }) => {
  // Open page in headless mode automatically
  await page.goto('https://sangrahiuat.piramalswasthya.org/-/single/JnDocVcnqt0L8NfA65aSBgpYFexezu9?st=YjtDgr6N!3EHD63usOiWyYKEnoXtF9aqnQO5JdlsSHWXjzuV9Mne0n3hHkTbT5Ae');

  const form = page.locator('form');
  await expect(form).toBeVisible({ timeout: 15000 });

  // Load dictionary
  const dictionary = await new Promise((resolve, reject) => {
    SpellChecker.getDictionary("en-US", (err, dict) => {
      if (err) reject(err);
      else resolve(dict);
    });
  });

  const spellingReport = [];

  // Scroll container gradually to render lazy elements
  await form.evaluate(async (el) => {
    const step = 200;
    for (let y = 0; y <= el.scrollHeight; y += step) {
      el.scrollTo(0, y);
      await new Promise(res => setTimeout(res, 50));
    }
  });

  // Get all visible text elements
  const allTextElements = form.locator('label, span, p, h1, h2, h3');
  const count = await allTextElements.count();

  for (let i = 0; i < count; i++) {
    const element = allTextElements.nth(i);
    if (await element.isVisible()) {
      let text = '';
      try {
        text = (await element.innerText()).trim();
      } catch {
        continue;
      }
      if (!text) continue;

      const words = text.split(/\s+/);
      for (const word of words) {
        if (!dictionary.spellCheck(word)) {
          spellingReport.push({ element: text, word, suggestions: dictionary.getSuggestions(word) });
        }
      }
    }
  }

  // ✅ Generate result
  if (spellingReport.length === 0) {
    console.log('✅ PASS: No spelling/grammar issues detected.');
  } else {
    console.log('❌ FAIL: Spelling/grammar issues found!');
    console.table(spellingReport);
  }
});
