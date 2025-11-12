import { test, expect } from '@playwright/test';
import { faker } from '@faker-js/faker';

test('ODK form automation with random Yes/No (fixed Q17 onwards)', async ({ page }) => {
  await page.goto('https://sangrahiuat.piramalswasthya.org/-/single/JnDocVcnqt0L8NfA65aSBgpYFexezu9?st=YjtDgr6N!3EHD63usOiWyYKEnoXtF9aqnQO5JdlsSHWXjzuV9Mne0n3hHkTbT5Ae');
  await expect(page.getByRole('group', { name: '1. Is the X-ray Centre' })).toBeVisible();

  // ---------------- Coordinates & altitude ----------------
  await page.getByRole('spinbutton', { name: 'latitude (x.y °)' }).fill(faker.location.latitude().toString());
  await page.getByRole('spinbutton', { name: 'longitude (x.y °)' }).fill(faker.location.longitude().toString());
  await page.getByRole('spinbutton', { name: 'altitude (m)' }).fill(faker.number.int({ min: 10, max: 500 }).toString());
  await page.getByRole('spinbutton', { name: 'accuracy (m)' }).fill(faker.number.int({ min: 1, max: 50 }).toString());

  // ---------------- Helper for random Yes/No ----------------
  const randomYesNo = () => (Math.random() < 0.5 ? 'Yes' : 'No');

  // ---------------- Dropdown picker ----------------
  async function pickDropdown(labelText) {
    const dropdownButton = page.locator('label').filter({ hasText: labelText }).getByRole('button');
    await dropdownButton.scrollIntoViewIfNeeded();
    await dropdownButton.click();
    const menu = page.locator('ul.dropdown-menu:visible li a label');
    const optionCount = await menu.count();
    if (optionCount > 0) {
      const randomIndex = Math.floor(Math.random() * optionCount);
      const option = menu.nth(randomIndex);
      await option.scrollIntoViewIfNeeded();
      await option.click();
      await page.waitForTimeout(300);
    }
  }

  await pickDropdown('Select Agency (X-Ray Service');
  await pickDropdown('Select District*');
  await pickDropdown('Select Facility');

  // ---------------- Radio button groups (1–16) ----------------
  const radioGroups = [
    '1. Is the X-ray Centre', '2. Is the x-ray room and', '3. Availability of Lead', '4. Availability of Lead glass',
    '5. Is Warning Light installed', '6. Is Warning light', '7. Availability of Chest', '8. Display of radiation',
    '9. Display of warning signage', '10. IEC Displaying timings', '11a. Is X-Ray equipment', '11b. Display of AERB Licence',
    '12a. Is proper data-entry', '12b. Is the data for time of', '12c. Copy of BHAVYA coupons', '12d. Copy of Prescription/OPD',
    '13a. Protective (Mobile)', '13b. Lead Apron * Physical', '13c. Goggles * Physical', '13d. Thyroid Shields *',
    '14a. Provision of ID Cards', '14b. Is X-ray technician', '15a. Is technological', '16a. Availability of SOP (',
    '16b. Equipment downtime', '16e. Availability of power'
  ];

  for (const group of radioGroups) {
    const choice = randomYesNo();
    const radio = page.getByRole('group', { name: group }).getByLabel(choice);
    if (await radio.count() > 0) {
      await radio.scrollIntoViewIfNeeded();
      await radio.waitFor({ state: 'visible', timeout: 5000 });
      await radio.check();
      await page.waitForTimeout(200);
    }
  }

  // ---------------- Numeric fields ----------------
  const numericFields = [
    { name: '12e. Total no of of patients', min: 1, max: 50 },
    { name: '12f. How many patients were', min: 1, max: 50 },
    { name: '16c. No. of days the X-ray', min: 1, max: 30 },
    { name: '16d. No. of days with power', min: 1, max: 30 }
  ];

  for (const field of numericFields) {
    const el = page.getByRole('spinbutton', { name: field.name });
    if (await el.count() > 0) {
      await el.scrollIntoViewIfNeeded();
      await el.fill(faker.number.int({ min: field.min, max: field.max }).toString());
      await page.waitForTimeout(100);
    }
  }

  // ---------------- Q17 onwards (Random Yes/No checkboxes) ----------------
  const q17Groups = [
    '/data/gp1/q17a_p1', '/data/gp1/q17b_p1', '/data/gp1/q17c_p1', '/data/gp1/q17d_p1',
    '/data/gp2/q17a_p2', '/data/gp2/q17b_p2', '/data/gp2/q17c_p2', '/data/gp2/q17d_p2',
    '/data/gp3/q17a_p3', '/data/gp3/q17b_p3', '/data/gp3/q17c_p3', '/data/gp3/q17d_p3'
  ];

async function randomCheck(selector) {
  // Locate visible Yes/No checkboxes for this question
  const yesOption = page.locator(`input[name="${selector}"][value="Yes"]`);
  const noOption = page.locator(`input[name="${selector}"][value="No"]`);

  const choice = Math.random() < 0.5 ? yesOption : noOption;

  if (await choice.count() > 0) {
    await choice.first().scrollIntoViewIfNeeded();
    await choice.first().waitFor({ state: 'visible', timeout: 5000 });
    if (!(await choice.first().isChecked())) {
      await choice.first().check({ force: true });
      console.log(`✅ ${selector} → ${await choice.first().getAttribute('value')}`);
    }
    await page.waitForTimeout(200);
  }
}

  for (const q of q17Groups) {
    await randomCheck(q);
    await page.mouse.wheel(0, 400); // helps load next group
  }

  // ---------------- Text fields ----------------
  const textFields = [
    'Name of X-Ray Technician *',
    'Name of Nodal Person (HM/BHM',
    'Name of Superintendent/DS/',
    'Name of State Representative *'
  ];

  for (const name of textFields) {
    const textbox = page.getByRole('textbox', { name });
    if (await textbox.count() > 0) {
      await textbox.scrollIntoViewIfNeeded();
      await textbox.fill(faker.person.fullName());
      await page.waitForTimeout(150);
    }
  }
await Promise.all([
  page.waitForURL('**/thanks', { timeout: 15000 }), // wait until URL changes to /thanks
  page.getByRole('button', { name: ' Submit' }).click(),
]);

// Optional: verify the Thank You content
const thankYouContent = page.locator('.vex-content');
await expect(thankYouContent).toContainText('Thank you for participating!', { timeout: 10000 });

// Close the page if you want to finish the test
await page.close();  // closes the browser tab
console.log('✅ Form submitted');
});
