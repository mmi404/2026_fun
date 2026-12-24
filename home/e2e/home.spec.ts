import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { collectErrors } from '../../games/trial/e2e/helpers';

const live = JSON.parse(readFileSync('games/live.json', 'utf8')) as string[];

const words = {
  en: { title: 'Goodbye 2026', game: /2026 on Trial/, licences: 'Font licences', other: 'বাংলা' },
  bn: { title: 'বিদায় ২০২৬', game: /কাঠগড়ায় ২০২৬/, licences: 'ফন্টের লাইসেন্স', other: 'EN' },
} as const;

for (const lang of ['en', 'bn'] as const) {
  test(`${lang}: the table holds the calendar and what is live, and leads there`, async ({ page }) => {
    const errors = collectErrors(page);
    const w = words[lang];
    for (const size of [{ width: 320, height: 568 }, { width: 1280, height: 800 }, { width: 360, height: 740 }]) {
      await page.setViewportSize(size);
      await page.goto(`/?lang=${lang}`);
      await expect(page.locator('h1')).toHaveText(w.title);
      await expect(page.getByRole('link', { name: w.game })).toBeVisible();
      await expect(page.locator('.thing')).toHaveCount(live.length);
      await expect(page.getByText(/coming soon|শীঘ্রই/i)).toHaveCount(0);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
    await expect(page.getByRole('link', { name: w.licences })).toHaveAttribute('href', '/licenses.txt');
    await page.getByRole('link', { name: w.game }).click();
    await expect(page).toHaveURL(/\/trial\/$/);
    expect(errors).toEqual([]);
  });
}

test('the choice of language is remembered, and the licences can be read', async ({ page, request }) => {
  await page.goto('/?lang=en');
  await page.getByRole('button', { name: 'বাংলা' }).click();
  await expect(page.locator('h1')).toHaveText(words.bn.title);
  await page.goto('/trial/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'bn');
  expect(await (await request.get('/licenses.txt')).text()).toContain('SIL OPEN FONT LICENSE');
});
