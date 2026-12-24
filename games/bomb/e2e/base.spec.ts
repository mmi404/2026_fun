import { expect, test } from '@playwright/test';
import { gzipSync } from 'node:zlib';
import { SIZES, collectErrors, expectNoOverflow } from './helpers';

const cases = [
  { lang: 'en', light: 'Light a bomb', brand: /Brand$/ },
  { lang: 'bn', light: 'একটা বোম ধরাও', brand: /মার্কা$/ },
] as const;

for (const { lang, light, brand } of cases) {
  test.describe(lang, () => {
    test('one label, nothing spilling, no errors', async ({ page }) => {
      const errors = collectErrors(page);
      for (const size of SIZES) {
        await page.setViewportSize(size);
        for (const seed of [1, 2, 5]) {
          await page.goto(`/bomb/?lang=${lang}&label=${seed}`);
          await page.evaluate(() => document.fonts.ready);
          await expect(page.locator('html')).toHaveAttribute('lang', lang);
          await expect(page.getByRole('heading', { name: brand })).toBeInViewport({ ratio: 1 });
          const button = page.getByRole('button', { name: light });
          await expect(button).toBeInViewport({ ratio: 1 });
          expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
          expect((await page.locator('.medallion').boundingBox())!.height).toBeGreaterThan(180);
          await expectNoOverflow(page);
        }
      }
      expect(errors).toEqual([]);
    });

    test('draws every word with its own fonts', async ({ page }) => {
      await page.goto(`/bomb/?lang=${lang}&label=3`);
      await page.evaluate(() => document.fonts.ready);
      const failed = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'error').length);
      expect(failed).toBe(0);
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('DOM.enable');
      await cdp.send('CSS.enable');
      const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
      const { nodeIds } = await cdp.send('DOM.querySelectorAll', {
        nodeId: root.nodeId,
        selector: '.print p, .print button, .reg b, .edge, .name textPath, text.name, .mark, .cracker-name',
      });
      expect(nodeIds.length).toBeGreaterThan(10);
      let used = 0;
      for (const nodeId of nodeIds) {
        const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
        used += fonts.length;
        expect(fonts.filter((f) => !f.isCustomFont)).toEqual([]);
      }
      expect(used).toBeGreaterThan(10);
    });

    for (const size of SIZES) test(`every brand name fits its line at ${size.width} px`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto(`/bomb/?lang=${lang}&label=1&test`);
      await page.evaluate(() => document.fonts.ready);
      const bad = await page.evaluate(() => {
        const test = (window as unknown as { bombTest: { brands: number; showBrand(i: number): void } }).bombTest;
        const out: string[] = [];
        for (let i = 0; i < test.brands; i++) {
          test.showBrand(i);
          const host = document.querySelector('.brand')!.getBoundingClientRect();
          const twin = document.querySelector<HTMLElement>('.twin-name')!;
          if (twin.offsetParent) {
            const r = twin.getBoundingClientRect();
            const inner = document.querySelector('.print')!.getBoundingClientRect();
            if (r.left < inner.left + 22 || r.right > inner.right - 22) out.push(`${i} twin ${twin.textContent}`);
          }
          for (const text of document.querySelectorAll('.brand text')) {
            const r = text.getBoundingClientRect();
            if (r.left < host.left - 3 || r.right > host.right + 3) out.push(`${i} ${text.textContent}`);
            const target = text.querySelector('textPath') ?? (text as SVGTextElement);
            // condensed past two thirds is no longer readable
            const set = Number(target.getAttribute('textLength'));
            if (set) {
              target.removeAttribute('textLength');
              const natural = (target as SVGTextContentElement).getComputedTextLength();
              target.setAttribute('textLength', String(set));
              if (set / natural < 0.64) out.push(`${i} squeezed ${(set / natural).toFixed(2)} ${text.textContent}`);
            }
          }
        }
        // the one-line brand, shown while a question is up on a short phone
        (window as unknown as { bombTest: { showQuestion(i: number): void } }).bombTest.showQuestion(0);
        const tag = document.querySelector<HTMLElement>('.tag')!;
        for (let i = 0; i < test.brands && tag.offsetParent; i++) {
          test.showBrand(i);
          if (tag.scrollWidth > tag.clientWidth + 1) out.push(`${i} line ${tag.textContent}`);
          if (parseFloat(getComputedStyle(tag).fontSize) < 12) out.push(`${i} tiny ${tag.textContent}`);
        }
        return out;
      });
      expect(bad).toEqual([]);
    });

    test('every question and its answers fit a 320 x 568 and a 360 x 740 phone', async ({ page }) => {
      const errors = collectErrors(page);
      // measured at rest, not while the turned banner is being slapped on
      await page.emulateMedia({ reducedMotion: 'reduce' });
      for (const size of SIZES) {
        await page.setViewportSize(size);
        await page.goto(`/bomb/?lang=${lang}&label=1&test`);
        await page.evaluate(() => document.fonts.ready);
        await page.waitForFunction(() => 'bombTest' in window);
        for (const flip of [false, true]) {
        const bad = await page.evaluate((flip) => {
          const test = (window as unknown as { bombTest: { questions: number; showQuestion(i: number, flipped: boolean): void } }).bombTest;
          const out: string[] = [];
          const inner = document.querySelector('.print')!.getBoundingClientRect();
          for (let i = 0; i < test.questions; i++) {
            test.showQuestion(i, flip);
            for (const node of document.querySelectorAll<HTMLElement>('.rule, .q, .choice')) {
              const r = node.getBoundingClientRect();
              const tall = node.matches('.q') ? r.height > 60 : node.matches('.choice') && r.height > 48;
              // the turned banner is stamped crooked, so its corners may reach a little further
              const edge = node.matches('.rule') && flip ? 14 : 22;
              if (tall || r.left < inner.left + edge || r.right > inner.right - edge || r.bottom > inner.bottom - 22 || node.scrollWidth > node.clientWidth + 1) {
                out.push(`${i} ${node.textContent}`);
              }
            }
            if (document.querySelector('.medallion')!.getBoundingClientRect().height < (flip ? 110 : 130)) out.push(`${i} no room for the tiger`);
            const tag = document.querySelector<HTMLElement>('.tag')!;
            if (tag.offsetParent && tag.scrollWidth > tag.clientWidth + 1) out.push(`${i} brand line`);
            if (document.documentElement.scrollHeight > innerHeight) out.push(`${i} scrolls`);
          }
          return out;
        }, flip);
        expect(bad).toEqual([]);
        }
      }
      expect(errors).toEqual([]);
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
      await page.goto(`/bomb/?lang=${lang}`, { waitUntil: 'networkidle' });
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

test('the border burns away clockwise', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/bomb/?label=1&burn=0.3&test');
  const border = page.locator('.border');
  await expect(border).toHaveAttribute('data-burn', '0.3');
  const flame = async () => (await page.locator('.border .flame').boundingBox())!;
  const at30 = await flame();
  await page.evaluate(() => (window as unknown as { bombTest: { burn(p: number): void } }).bombTest.burn(0.7));
  const at70 = await flame();
  expect(at30.x).toBeGreaterThan(300); // right side
  expect(at70.x).toBeLessThan(40); // left side
  await page.evaluate(() => (window as unknown as { bombTest: { burn(p: number): void } }).bombTest.burn(1));
  await expect(page.locator('.border .flame')).toBeHidden();
  expect(errors).toEqual([]);
});

test('the language button swaps the label and keeps the same brand', async ({ page }) => {
  await page.goto('/bomb/?lang=en&label=1');
  const heading = page.getByRole('heading', { level: 1 });
  const first = await heading.getAttribute('aria-label');
  await page.getByRole('button', { name: 'বাং' }).click();
  await expect(heading).toHaveAttribute('aria-label', /মার্কা$/);
  await page.getByRole('button', { name: 'EN' }).click();
  await expect(heading).toHaveAttribute('aria-label', first!);
});
