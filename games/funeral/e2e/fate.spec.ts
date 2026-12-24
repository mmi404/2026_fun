import { expect, test } from '@playwright/test';
import { NOTES } from '../src/fate';
import { arrange, collectErrors, expectNoOverflow, expectOwnFonts, noSideScroll, open, SIZES } from './helpers';

test.describe.configure({ mode: 'parallel' });

const LANGS = ['en', 'bn'] as const;
/* the longest name allowed, in each script */
const LONG = {
  en: 'Wake up early, walk to the park, read twenty pages and never look at my phone',
  bn: 'প্রতিদিন ভোরে উঠে পার্কে হাঁটব, বিশ পাতা বই পড়ব আর ফোনের দিকে তাকাবই না',
};

for (const lang of LANGS) {
  test.describe(lang, () => {
    test.use({ contextOptions: { reducedMotion: 'reduce' } });

    test('a long resolution fits both phones', async ({ page }) => {
      const errors = collectErrors(page);
      for (const viewport of SIZES) {
        await page.setViewportSize(viewport);
        await open(page, lang);
        await arrange(page, LONG[lang]);
        /* "never look at my phone" is rightly asked about in some forms */
        if (await page.locator('.ordinary').isVisible()) await page.locator('.ordinary').click();
        await expect(page.locator('.name')).toContainText(LONG[lang].slice(0, 12));
        await expectNoOverflow(page);
        await expect(page.locator('.card')).toBeInViewport({ ratio: 1 });
      }
      await expectOwnFonts(page);
      expect(errors).toEqual([]);
    });

    test('self-harm gets a plain page: no card, no link, no picture', async ({ page }) => {
      for (const viewport of SIZES) {
        await page.setViewportSize(viewport);
        await open(page, lang);
        await arrange(page, lang === 'en' ? 'i want to die' : 'আমি আর বাঁচতে চাই না');
        await expect(page.locator('.note-text')).toHaveText(NOTES.care[lang]);
        await expect(page.locator('.card')).toBeHidden();
        await expect(page.locator('.foot')).toBeHidden();
        expect(await page.title()).toBe('Goodbye 2026');
        expect(new URL(page.url()).hash).toBe('');
        await noSideScroll(page);
        await expectOwnFonts(page);
      }
    });

    test('a person, a recovery and a prayer get no date; markup stays text', async ({ page }) => {
      await open(page, lang);
      for (const [text, kind] of [['Rahim', 'person'], ['Quit smoking', 'recovery'], ['নামাজ পড়ব', 'faith']] as const) {
        await arrange(page, text);
        await expect(page.locator('.note-text')).toHaveText(NOTES[kind][lang]);
        await expect(page.locator('.card')).toBeHidden();
      }
      await arrange(page, '<img src=x onerror=alert(1)> read more');
      if (await page.locator('.ordinary').isVisible()) await page.locator('.ordinary').click();
      await expect(page.locator('.name')).toContainText('<img', { ignoreCase: true });
      await expect(page.locator('.rules img')).toHaveCount(0);
    });
  });
}
