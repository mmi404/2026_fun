import { expect, test, type Page } from '@playwright/test';
import { gzipSync } from 'node:zlib';

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

const cases = [
  { lang: 'en', title: '2026 on Trial', cta: 'Confess', font: '46px "Trial Verdict"' },
  { lang: 'bn', title: 'কাঠগড়ায় ২০২৬', cta: 'দোষ স্বীকার করুন', font: '700 46px Atma' },
] as const;

for (const { lang, title, cta, font } of cases) {
  test.describe(lang, () => {
    test('shows everything without scrolling, with no errors', async ({ page }) => {
      const errors = collectErrors(page);
      for (const size of [{ width: 360, height: 740 }, { width: 320, height: 568 }]) {
        await page.setViewportSize(size);
        await page.goto(`/trial/?lang=${lang}`);
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator('html')).toHaveAttribute('lang', lang);
        await expect(page.getByRole('heading', { name: title })).toBeInViewport({ ratio: 1 });
        const button = page.getByRole('button', { name: cta });
        await expect(button).toBeInViewport({ ratio: 1 });
        expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const overflow = await page.evaluate(() => ({
          x: document.documentElement.scrollWidth - innerWidth,
          y: document.documentElement.scrollHeight - innerHeight,
        }));
        expect(overflow).toEqual({ x: 0, y: 0 });
      }
      expect(errors).toEqual([]);
    });

    test('loads its own fonts', async ({ page }) => {
      await page.goto(`/trial/?lang=${lang}`);
      await page.evaluate(() => document.fonts.ready);
      const loaded = await page.evaluate(
        ([verdict, sample]) => ({
          title: document.fonts.check(verdict!, sample),
          bangla: [...document.fonts].some(
            (f) => f.status === 'loaded' && /Atma|Tiro|Trial Switch/.test(f.family),
          ),
          failed: [...document.fonts].filter((f) => f.status === 'error').length,
        }),
        [font, title],
      );
      expect(loaded).toEqual({ title: true, bangla: true, failed: 0 });
    });

    test('draws no text with a system font', async ({ page }) => {
      await page.goto(`/trial/?lang=${lang}`);
      await page.evaluate(() => document.fonts.ready);
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('DOM.enable');
      await cdp.send('CSS.enable');
      const { root } = await cdp.send('DOM.getDocument');
      const { nodeIds } = await cdp.send('DOM.querySelectorAll', {
        nodeId: root.nodeId,
        selector: 'h1, .note span, .charge, .confess span, .lang button, .lang span',
      });
      expect(nodeIds.length).toBeGreaterThan(5);
      for (const nodeId of nodeIds) {
        const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
        expect(fonts.length).toBeGreaterThan(0);
        expect(fonts.filter((f) => !f.isCustomFont)).toEqual([]);
      }
    });

    test('first load stays under 300 KB', async ({ page }) => {
      const bodies: Promise<{ url: string; size: number }>[] = [];
      page.on('response', (r) => {
        bodies.push(
          r.body().then((b) => ({
            url: r.url(),
            // fonts are already compressed; everything else is gzipped on the way
            size: r.url().endsWith('.woff2') ? b.length : gzipSync(b).length,
          })),
        );
      });
      await page.goto(`/trial/?lang=${lang}`, { waitUntil: 'networkidle' });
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
  await page.goto('/trial/?lang=en');
  await page.getByRole('button', { name: 'বাংলা' }).click();
  await expect(page.locator('h1')).toHaveText('কাঠগড়ায় ২০২৬');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'bn');
  await page.goto('/trial/');
  await expect(page.locator('h1')).toHaveText('কাঠগড়ায় ২০২৬');
});

test('home page links to the trial', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/');
  await page.getByRole('link').click();
  await expect(page).toHaveURL(/\/trial\/$/);
  expect(errors).toEqual([]);
});
