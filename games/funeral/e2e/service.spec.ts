import { expect, test } from '@playwright/test';
import { NOTES } from '../src/fate';
import { strings } from '../src/strings';
import { arrange, collectErrors, expectNoOverflow, expectOwnFonts, noSideScroll, open, SIZES } from './helpers';

test.describe.configure({ mode: 'parallel' });

const GYM = { en: 'Go to the gym every day', bn: 'রোজ জিমে যাব' };

for (const lang of ['en', 'bn'] as const) {
  const t = strings[lang];

  test.describe(lang, () => {
    test('form, service, card, and another', async ({ page }) => {
      const errors = collectErrors(page);
      for (const viewport of SIZES) {
        await page.setViewportSize(viewport);
        await open(page, lang);
        await page.locator('[data-s="arrange"]').click();
        await noSideScroll(page);
        await expect(page.locator('.form-title')).toHaveText(t.particulars);
        await page.locator('.proceed').click();
        await expect(page.locator('.warn')).toHaveText(t.needWords);
        await page.locator('#resolution').fill('🙂');
        await page.locator('.proceed').click();
        await expect(page.locator('.warn')).toHaveText(t.needWords);
        await page.locator('#resolution').fill('gym '.repeat(30));
        await expect(page.locator('.warn')).toHaveText(t.firstOnly);
        await page.locator('#resolution').fill('gym '.repeat(100));
        await page.locator('.proceed').click();
        await expect(page.locator('.warn')).toHaveText(t.tooLong);
        await expectOwnFonts(page);

        await page.locator('.examples button').first().click();
        await expect(page.locator('#resolution')).not.toHaveValue('');
        await page.locator('#resolution').fill(GYM[lang]);
        await page.locator('#resolution').press('Enter');
        await expect(page.locator('.card')).toHaveClass(/pressing/);
        await expect(page.locator('.again')).toBeHidden();
        await page.mouse.click(10, 300);
        await expect(page.locator('.card')).not.toHaveClass(/pressing/);
        await expect(page.locator('.again')).toBeInViewport();
        await expectNoOverflow(page);
        await page.locator('.again').click();
        await expect(page.locator('#resolution')).toHaveValue('');
      }
      expect(errors).toEqual([]);
    });

    test('the sequence ends by itself within four seconds', async ({ page }) => {
      await open(page, lang);
      await arrange(page, GYM[lang]);
      const longest = await page.evaluate(() =>
        Math.max(...document.getAnimations().map((a) => Number(a.effect!.getComputedTiming().endTime))),
      );
      expect(longest).toBeGreaterThan(2000);
      expect(longest).toBeLessThanOrEqual(4000);
      await expect(page.locator('.card')).not.toHaveClass(/pressing/, { timeout: 4500 });
    });

    test('reduced motion goes straight to the card', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await open(page, lang);
      await arrange(page, GYM[lang]);
      await expect(page.locator('.card')).not.toHaveClass(/pressing/);
      await expect(page.locator('.again')).toBeVisible();
      expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    });

    test('the question: ordinary goes on, heavier gets the kind words', async ({ page }) => {
      const errors = collectErrors(page);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      for (const viewport of SIZES) {
        await page.setViewportSize(viewport);
        await open(page, lang);
        await arrange(page, lang === 'en' ? 'be braver somehow' : 'রাগ কমাব');
        await expect(page.locator('.ask-text')).toHaveText(t.askText);
        await expect(page.locator('.card')).toBeHidden();
        await expect(page.locator('.foot')).toBeHidden();
        expect(await page.locator('.name').textContent()).not.toContain('braver');
        const a = (await page.locator('.ordinary').boundingBox())!;
        const b = (await page.locator('.heavy').boundingBox())!;
        expect([a.width, a.height]).toEqual([b.width, b.height]);
        await noSideScroll(page);
        await expectOwnFonts(page);
        await page.locator('.heavy').click();
        await expect(page.locator('.note-text')).toHaveText(NOTES.care[lang]);
        await arrange(page, lang === 'en' ? 'be braver somehow' : 'রাগ কমাব');
        await page.locator('.ordinary').click();
        await expect(page.locator('.card')).toBeVisible();
        await expectNoOverflow(page);
      }
      expect(errors).toEqual([]);
    });
  });
}

test('sound waits for a tap, rings once, and mute is remembered', async ({ page }) => {
  await page.addInitScript(() => {
    const made = { contexts: 0, tones: 0 };
    Object.assign(window, { made });
    const Real = window.AudioContext;
    window.AudioContext = class extends Real {
      constructor() {
        super();
        made.contexts++;
      }
      override createOscillator() {
        made.tones++;
        return super.createOscillator();
      }
    };
  });
  const made = () => page.evaluate(() => (window as unknown as { made: { contexts: number; tones: number } }).made);
  await open(page, 'en');
  expect(await made()).toEqual({ contexts: 0, tones: 0 });
  await arrange(page, GYM.en);
  const once = await made();
  expect(once.contexts).toBe(1);
  expect(once.tones).toBeGreaterThan(0);
  await page.mouse.click(10, 300);
  await page.locator('.mute').click();
  await expect(page.locator('.mute')).toHaveText(strings.en.soundOff);
  await page.reload();
  await expect(page.locator('.mute')).toHaveText(strings.en.soundOff);
  await arrange(page, GYM.en);
  expect((await made()).tones).toBe(0);
});
