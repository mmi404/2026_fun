import { expect, test } from '@playwright/test';
import { gzipSync } from 'node:zlib';
import { collectErrors, credit, DAY, NIGHT, noSideways, ready } from './helpers';

test.describe.configure({ mode: 'parallel' });

const sizes = [
  { width: 360, height: 740 },
  { width: 320, height: 568 },
];

const cases = [
  { lang: 'en', title: 'One Global Firework', first: 'Chrysanthemum', second: 'Willow', no: 'No. 2' },
  { lang: 'bn', title: 'এক পৃথিবী, এক আতশবাজি', first: 'চন্দ্রমল্লিকা', second: 'বটের ঝুরি', no: 'নং ২' },
] as const;

for (const { lang, title, first, second, no } of cases) {
  test.describe(lang, () => {
    test('every plate fits both phones, with no errors', async ({ page }) => {
      const errors = collectErrors(page);
      for (const size of sizes) {
        await page.setViewportSize(size);
        await ready(page, `/firework/?lang=${lang}`);
        await expect(page.locator('html')).toHaveAttribute('lang', lang);
        await expect(page.getByRole('heading', { name: title })).toBeInViewport({ ratio: 1 });
        for (let plate = 1; plate <= 8; plate++) {
          await noSideways(page);
          await expect(page.locator('.desc')).toBeInViewport({ ratio: 1 });
          await credit(page);
          expect((await page.locator('.picture').boundingBox())!.height).toBeGreaterThan(150);
          await page.locator('.next').click();
        }
      }
      expect(errors).toEqual([]);
    });

    test('plates turn by arrows, keys, swipe and number', async ({ page }) => {
      await ready(page, `/firework/?lang=${lang}`);
      const name = page.locator('.name');
      await expect(name).toHaveText(first);
      await page.locator('.next').click();
      await expect(name).toHaveText(second);
      await expect(page.locator('.number')).toHaveText(no);
      await page.locator('.prev').click();
      await expect(name).toHaveText(first);
      await page.keyboard.press('ArrowRight');
      await expect(name).toHaveText(second);
      await page.keyboard.press('ArrowLeft');
      const box = (await page.locator('.picture').boundingBox())!;
      const y = box.y + box.height / 2;
      await page.mouse.move(box.x + box.width - 30, y);
      await page.mouse.down();
      await page.mouse.move(box.x + 30, y, { steps: 6 });
      await page.mouse.up();
      await expect(name).toHaveText(second);
      await page.locator('.ticks button').nth(0).click();
      await expect(name).toHaveText(first);
    });

    test('draws no text with a system font', async ({ page }) => {
      await ready(page, `/firework/?lang=${lang}`);
      const failed = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'error').length);
      expect(failed).toBe(0);
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('DOM.enable');
      await cdp.send('CSS.enable');
      const { root } = await cdp.send('DOM.getDocument');
      const { nodeIds } = await cdp.send('DOM.querySelectorAll', {
        nodeId: root.nodeId,
        selector: '.book button, .book span, .book p, .book h1, .book h2',
      });
      expect(nodeIds.length).toBeGreaterThan(12);
      for (const nodeId of nodeIds) {
        const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
        expect(fonts.filter((f) => !f.isCustomFont)).toEqual([]);
      }
    });

    test('is paper by day and sky by night', async ({ page }) => {
      const errors = collectErrors(page);
      const ground = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      await ready(page, `/firework/?lang=${lang}&now=${DAY}`);
      expect(await ground()).toBe('rgb(234, 223, 198)');
      await page.locator('.theme').click();
      expect(await ground()).toBe('rgb(14, 26, 51)');
      for (const size of sizes) {
        await page.setViewportSize(size);
        await ready(page, `/firework/?lang=${lang}&now=${NIGHT}`);
        expect(await ground()).toBe('rgb(14, 26, 51)');
        await noSideways(page);
      }
      expect(errors).toEqual([]);
    });

    test('first load stays under 300 KB', async ({ page }) => {
      const bodies: Promise<{ url: string; size: number }>[] = [];
      page.on('response', (r) => {
        if (r.request().method() === 'HEAD') return;
        bodies.push(
          r.body().then((b) => ({
            url: r.url(),
            size: r.url().endsWith('.woff2') ? b.length : gzipSync(b).length,
          })),
        );
      });
      await page.goto(`/firework/?lang=${lang}`, { waitUntil: 'networkidle' });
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
