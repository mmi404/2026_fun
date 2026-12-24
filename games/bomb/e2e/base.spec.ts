import { expect, test } from '@playwright/test';
import { gzipSync } from 'node:zlib';
import { SIZES, collectErrors, expectNoOverflow } from './helpers';

const cases = [
  { lang: 'en', another: 'Print another label', brand: /Brand$/ },
  { lang: 'bn', another: 'আরেকটা লেবেল ছাপাও', brand: /মার্কা$/ },
] as const;

for (const { lang, another, brand } of cases) {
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
          const button = page.getByRole('button', { name: another });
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
        return out;
      });
      expect(bad).toEqual([]);
    });

    test('every question and its answers fit a 320 x 568 and a 360 x 740 phone', async ({ page }) => {
      const errors = collectErrors(page);
      for (const size of SIZES) {
        await page.setViewportSize(size);
        await page.goto(`/bomb/?lang=${lang}&label=1&test`);
        await page.evaluate(() => document.fonts.ready);
        await page.waitForFunction(() => 'bombTest' in window);
        const bad = await page.evaluate(() => {
          const test = (window as unknown as { bombTest: { questions: number; showQuestion(i: number): void } }).bombTest;
          const out: string[] = [];
          const inner = document.querySelector('.print')!.getBoundingClientRect();
          for (let i = 0; i < test.questions; i++) {
            test.showQuestion(i);
            for (const node of document.querySelectorAll<HTMLElement>('.rule, .q, .choice')) {
              const r = node.getBoundingClientRect();
              const tall = node.matches('.q') ? r.height > 60 : node.matches('.choice') && r.height > 48;
              if (tall || r.left < inner.left + 22 || r.right > inner.right - 22 || r.bottom > inner.bottom - 22 || node.scrollWidth > node.clientWidth + 1) {
                out.push(`${i} ${node.textContent}`);
              }
            }
            if (document.querySelector('.medallion')!.getBoundingClientRect().height < 130) out.push(`${i} no room for the tiger`);
            if (document.documentElement.scrollHeight > innerHeight) out.push(`${i} scrolls`);
          }
          return out;
        });
        expect(bad).toEqual([]);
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
  await expect(page.locator('.border .flame')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('another label changes the brand, and the language choice keeps it', async ({ page }) => {
  await page.goto('/bomb/?lang=en&label=1');
  const heading = page.getByRole('heading');
  const first = await heading.getAttribute('aria-label');
  await page.getByRole('button', { name: 'Print another label' }).click();
  expect(await heading.getAttribute('aria-label')).not.toBe(first);
  const second = await heading.getAttribute('aria-label');
  await page.getByRole('button', { name: 'বাং' }).click();
  await expect(heading).toHaveAttribute('aria-label', /মার্কা$/);
  await page.getByRole('button', { name: 'EN' }).click();
  await expect(heading).toHaveAttribute('aria-label', second!);
});
