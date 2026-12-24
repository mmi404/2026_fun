import { expect, test } from '@playwright/test';
import { gzipSync } from 'node:zlib';
import { collectErrors, expectNoOverflow, expectOwnFonts, SIZES } from './helpers';

const cases = [
  { lang: 'en', opening: 'In Affectionate Remembrance of', arrange: 'Arrange a funeral' },
  { lang: 'bn', opening: 'সশ্রদ্ধ স্মরণে', arrange: 'শেষ বিদায়ের আয়োজন করুন' },
] as const;

for (const { lang, opening, arrange } of cases) {
  test.describe(lang, () => {
    test('shows the whole card without scrolling, with no errors', async ({ page }) => {
      const errors = collectErrors(page);
      for (const size of SIZES) {
        await page.setViewportSize(size);
        await page.goto(`/funeral/?lang=${lang}`);
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator('html')).toHaveAttribute('lang', lang);
        await expect(page.locator('.opening')).toHaveText(opening);
        await expect(page.locator('.card')).toBeInViewport({ ratio: 1 });
        const button = page.getByRole('button', { name: arrange });
        await expect(button).toBeInViewport({ ratio: 1 });
        expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect((await page.locator('.emboss').boundingBox())!.height).toBeGreaterThan(80);
        await expectNoOverflow(page);
      }
      expect(errors).toEqual([]);
    });

    test('draws no text with a system font', async ({ page }) => {
      await page.goto(`/funeral/?lang=${lang}`);
      await expectOwnFonts(page);
    });

    test('first load stays under 300 KB', async ({ page }) => {
      const bodies: Promise<{ url: string; size: number }>[] = [];
      page.on('response', (r) => {
        bodies.push(
          r.body().then((b) => ({
            url: r.url(),
            size: r.url().endsWith('.woff2') ? b.length : gzipSync(b).length,
          })),
        );
      });
      await page.goto(`/funeral/?lang=${lang}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      const files = await Promise.all(bodies);
      const total = files.reduce((sum, f) => sum + f.size, 0);
      console.log(
        `${lang} first load ${(total / 1024).toFixed(1)} KB: ` +
          files.map((f) => `${f.url.split('/').pop()} ${(f.size / 1024).toFixed(1)}`).join(', '),
      );
      expect(total).toBeLessThan(300 * 1024);
    });
  });
}

test('language choice survives a reload', async ({ page }) => {
  await page.goto('/funeral/?lang=en');
  await page.getByRole('button', { name: 'বাংলা' }).click();
  await expect(page.locator('.opening')).toHaveText('সশ্রদ্ধ স্মরণে');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'bn');
});
