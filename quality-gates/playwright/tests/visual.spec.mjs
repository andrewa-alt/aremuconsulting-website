import { test, expect } from '@playwright/test';

const pages = [
  { name: 'home', path: '/' },
  { name: 'how-it-works', path: '/how-it-works' },
  { name: 'contact', path: '/contact' },
];

for (const sitePage of pages) {
  test(`${sitePage.name} matches its visual baseline`, async ({ page }) => {
    await page.goto(sitePage.path, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`${sitePage.name}.png`, {
      fullPage: true,
    });
  });
}
