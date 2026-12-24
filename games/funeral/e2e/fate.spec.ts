import { expect, test, type Page } from '@playwright/test';
import { BANK } from '../src/fate/bank';
import { NOTES } from '../src/fate';
import { collectErrors, expectNoOverflow, expectOwnFonts, SIZES } from './helpers';

const LANGS = ['en', 'bn'] as const;
const ids = Object.entries(BANK).flatMap(([category, list]) => list.map((entry, i) => ({ id: `${category}-${i + 1}`, entry })));
/* the longest name allowed, in each script */
const LONG = {
  en: 'Wake up early, walk to the park, read twenty pages and never look at my phone',
  bn: 'প্রতিদিন ভোরে উঠে পার্কে হাঁটব, বিশ পাতা বই পড়ব আর ফোনের দিকে তাকাবই না',
};

const preview = (page: Page, text: string, id?: string) =>
  page.evaluate(([t, i]) => (window as unknown as { funeralPreview(t: string, i?: string): void }).funeralPreview(t!, i), [text, id]);

const open = async (page: Page, lang: string) => {
  await page.goto(`/funeral/?lang=${lang}`);
  await page.evaluate(() => document.fonts.ready);
};

for (const lang of LANGS) {
  test.describe(lang, () => {
    /* the longest of each field, and the longest altogether */
    const size = (lines: readonly string[]) => lines.reduce((n, s) => n + [...s].length, 0);
    const longest = [
      ...[0, 1, 2].map((part) => [...ids].sort((a, b) => [...b.entry[lang][part]!].length - [...a.entry[lang][part]!].length)[0]!.id),
      ...[...ids].sort((a, b) => size(b.entry[lang]) - size(a.entry[lang])).slice(0, 3).map((x) => x.id),
    ];

    for (const viewport of SIZES) {
      test(`longest text fits at ${viewport.width}x${viewport.height}`, async ({ page }) => {
        const errors = collectErrors(page);
        await page.setViewportSize(viewport);
        await open(page, lang);
        for (const id of longest) {
          await preview(page, LONG[lang], id);
          await expect(page.locator('.name')).toContainText(LONG[lang].slice(0, 12));
          await expectNoOverflow(page);
          await expect(page.locator('.card')).toBeInViewport({ ratio: 1 });
        }
        await expectOwnFonts(page);
        expect(errors).toEqual([]);
      });
    }

    test(`every set fits on the small phone`, async ({ page }) => {
      await page.setViewportSize(SIZES[1]!);
      await open(page, lang);
      const spilled: string[] = [];
      for (const { id } of ids) {
        await preview(page, LONG[lang], id);
        const bad = await page.evaluate(() => {
          const rules = document.querySelector('.rules')!;
          return rules.scrollHeight > rules.clientHeight + 1 || rules.scrollWidth > rules.clientWidth + 1 || document.querySelector('.emboss')!.clientHeight < 40;
        });
        if (bad) spilled.push(id);
      }
      expect(spilled).toEqual([]);
    });

    test('self-harm gets a plain page, not a card', async ({ page }) => {
      for (const viewport of SIZES) {
        await page.setViewportSize(viewport);
        await open(page, lang);
        await preview(page, lang === 'en' ? 'i want to die' : 'আমি আর বাঁচতে চাই না');
        await expect(page.locator('.note-text')).toHaveText(NOTES.care[lang]);
        await expect(page.locator('.card')).toBeHidden();
        await expect(page.locator('.arrange')).toBeHidden();
        expect(await page.title()).toBe('Goodbye 2026');
        const x = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        expect(x).toBe(0);
        await expect(page.locator('.note-text')).toBeInViewport({ ratio: 1 });
        await expectOwnFonts(page);
      }
    });

    test('a person and a recovery resolution get no date', async ({ page }) => {
      await open(page, lang);
      for (const [text, kind] of [['Rahim', 'person'], ['Quit smoking', 'recovery']] as const) {
        await preview(page, text);
        await expect(page.locator('.note-text')).toHaveText(NOTES[kind][lang]);
        await expect(page.locator('.card')).toBeHidden();
      }
      await preview(page, '<img src=x onerror=alert(1)> read more');
      await expect(page.locator('.rules img')).toHaveCount(0);
    });
  });
}
