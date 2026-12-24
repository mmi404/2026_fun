import { expect, test } from '@playwright/test';
import { gzipSync } from 'node:zlib';
import { collectErrors, expectNoOverflow, LANGS, open, serve, SIZES } from './helpers';

const words = {
  en: { title: 'Smash 2026', lines: ['Smash', '2026'], face: 'Shrikhand' },
  bn: { title: 'ভাঙো ২০২৬', lines: ['ভাঙো', '২০২৬'], face: 'Galada' },
} as const;

for (const lang of LANGS) {
  test.describe(lang, () => {
    const { title, lines, face } = words[lang];

    for (const size of SIZES) {
      test(`fits ${size.width}x${size.height} with no errors`, async ({ page }) => {
        const errors = collectErrors(page);
        await page.setViewportSize(size);
        await open(page, `lang=${lang}`);
        await expect(page.locator('html')).toHaveAttribute('lang', lang);
        await expect(page.getByRole('heading', { name: title })).toBeInViewport({ ratio: 1 });
        await expectNoOverflow(page);
        for (const name of ['.lang', '.mute']) {
          const box = (await page.locator(name).boundingBox())!;
          expect(box.width).toBeGreaterThanOrEqual(44);
          expect(box.height).toBeGreaterThanOrEqual(44);
        }
        expect(errors).toEqual([]);
      });
    }

    test('letters each word whole, split at one hard line, so joined letters survive', async ({ page }) => {
      await open(page, `lang=${lang}`);
      const art = await page.evaluate(() => {
        const texts = [...document.querySelectorAll('.title text')];
        return {
          pieces: texts.filter((t) => t.children.length).length,
          words: [...new Set(texts.map((t) => t.textContent))],
          offsets: [...document.querySelectorAll('.title linearGradient')].map((g) =>
            [...g.querySelectorAll('stop')].map((s) => s.getAttribute('offset')),
          ),
        };
      });
      expect(art.pieces).toBe(0);
      expect(art.words).toEqual(lines);
      for (const [, a, b] of art.offsets) expect(a).toBe(b);
    });

    test('draws every letter with its own fonts', async ({ page }) => {
      // with no server the slogan stays up, so it can be checked too
      await open(page, `lang=${lang}`, 'off');
      const failed = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'error').length);
      expect(failed).toBe(0);
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('DOM.enable');
      await cdp.send('CSS.enable');
      const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
      const { nodeIds } = await cdp.send('DOM.querySelectorAll', {
        nodeId: root.nodeId,
        selector: '.title text, .slogan-art text, .lang, .hint, .board-text',
      });
      expect(nodeIds.length).toBeGreaterThan(5);
      const families = new Set<string>();
      for (const nodeId of nodeIds) {
        const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
        expect(fonts.length).toBeGreaterThan(0);
        expect(fonts.filter((f) => !f.isCustomFont)).toEqual([]);
        for (const f of fonts) families.add(f.familyName);
      }
      expect([...families].join()).toContain(face);
      expect([...families].join()).toContain('Baloo');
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
      await serve(page);
      await page.goto(`/smash/?lang=${lang}`, { waitUntil: 'networkidle' });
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

test('language and mute survive a reload', async ({ page }) => {
  await serve(page);
  await open(page, '');
  await page.locator('.lang').click();
  await expect(page.locator('h1 .sr')).toHaveText('ভাঙো ২০২৬');
  await page.locator('.mute').click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'bn');
  await expect(page.locator('.mute')).toHaveAttribute('aria-pressed', 'true');
});
