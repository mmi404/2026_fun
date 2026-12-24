import { expect, test } from '@playwright/test';
import { BANK } from '../src/verdict/bank';
import { button, collectErrors, expectNoOverflow, open, toVerdict, words } from './helpers';

/** The same flow for both languages; each language has its own file so they run side by side. */
export function hearingTests(lang: 'en' | 'bn'): void {
  const w = words[lang];

  test.describe(lang, () => {
    let errors: string[];
    test.beforeEach(({ page }) => {
      errors = collectErrors(page);
    });
    test.afterEach(() => expect(errors).toEqual([]));

    test('confession to verdict at full length, in under ten seconds', async ({ page }) => {
      await open(page, lang, w.crime);
      const started = Date.now();
      await button(page, w.submit).click();
      await expect(page.locator('.sheet')).toHaveAttribute('data-screen', 'hearing');
      await expect(page.locator('.case.on')).toContainText(lang === 'en' ? '2026/' : '২০২৬/');
      await expect(page.locator('.guilty')).toHaveCSS('opacity', '1', { timeout: 7000 });
      await expect(page.locator('.sheet')).toHaveAttribute('data-screen', 'verdict', { timeout: 6000 });
      expect(Date.now() - started).toBeLessThan(10_500);
      await expect(page.getByRole('heading', { name: w.guilty })).toBeFocused();
      await expect(page.locator('[aria-live="polite"]')).toContainText(w.guilty);
      for (const part of ['.ruling .title', '.remark', '.sentence']) await expect(page.locator(part)).toBeInViewport({ ratio: 1 });
      await expect(page.locator('.crime')).toContainText(w.crime);
      await button(page, w.again).click();
      await expect(page.locator('#crime')).toHaveValue('');
    });

    test('empty confession only raises an eyebrow', async ({ page }) => {
      await open(page, lang, '   ');
      await button(page, w.submit).click();
      await expect(page.locator('.quip')).toHaveText(w.empty);
      await expect(page.locator('.sheet')).toHaveAttribute('data-screen', 'confess');
    });

    test('keyboard alone gets through, and a tap or key skips', async ({ page }) => {
      await page.goto(`/trial/?lang=${lang}`);
      await button(page, w.confess).focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('#crime')).toBeFocused();
      await page.keyboard.type(w.crime);
      await page.keyboard.press('Enter');
      await expect(button(page, w.skip)).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('heading', { name: w.guilty })).toBeFocused();
      await expect(page.locator('.sheet')).toHaveClass(/pictured/);
      await page.keyboard.press('Tab');
      await expect(page.locator('.ruling .sue')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.locator('.save')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(button(page, w.again)).toBeFocused();
    });

    test('every verdict in the bank fits: whole at 360x740, by scrolling at 320x568', async ({ page }) => {
      // with a share sheet, so all three notes take their room
      await page.addInitScript(() => {
        Object.defineProperty(Navigator.prototype, 'share', { value: async () => {} });
        Object.defineProperty(Navigator.prototype, 'canShare', { value: () => true });
      });
      await toVerdict(page, lang, 'a long confession that needs two whole lines of its own to be quoted back at the accused');
      await expect(page.locator('.share')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const lines = Object.values(BANK).flatMap((list) => list.map((v) => v[lang]));
      for (const size of [{ width: 360, height: 740 }, { width: 320, height: 568 }]) {
        await page.setViewportSize(size);
        const bad = await page.evaluate(
          ([all, label]) => {
            const text = (selector: string, value: string) => (document.querySelector(selector)!.textContent = value);
            return all.flatMap(([title, remark, sentence]) => {
              text('.ruling .title', title);
              text('.remark', remark);
              text('.sentence', `${label}: ${sentence}`);
              const bottom = document.querySelector('.again')!.getBoundingClientRect().bottom + scrollY;
              const room = innerHeight >= 700 ? innerHeight : document.documentElement.scrollHeight;
              const judge = document.querySelector('.court')!.clientHeight;
              return bottom > room + 2 || judge < 90 ? [`${title} (${Math.round(bottom)} of ${room}, judge ${judge})`] : [];
            });
          },
          [lines, lang === 'en' ? 'Sentence' : 'সাজা'] as const,
        );
        expect(bad).toEqual([]);
      }
    });

    test('long confessions stay on the board', async ({ page }) => {
      const long = lang === 'en' ? 'a'.repeat(140) : 'ঘুমিয়েছিলাম'.repeat(12).slice(0, 140);
      const prose = 'সারা বছর প্রতিদিন রাতে ভেবেছি কাল থেকে সকালে উঠব, তারপর আবার ফোন হাতে নিয়ে ভোর করে দিয়েছি এবং দুপুরে উঠে বলেছি আজ শরীরটা ভালো নেই ভাই'.slice(0, 140);
      for (const size of [{ width: 320, height: 568 }, { width: 360, height: 740 }]) {
        await page.setViewportSize(size);
        for (const crime of [long, prose]) {
          await open(page, lang, crime);
          await expect(page.locator('.paper')).toContainText('/140');
          await expectNoOverflow(page);
          await button(page, w.submit).click();
          await button(page, w.skip).click();
          await expectNoOverflow(page);
          if (size.height < 700) await button(page, w.again).scrollIntoViewIfNeeded();
          await expect(button(page, w.again)).toBeInViewport({ ratio: 1 });
        }
      }
    });

    test('with the keyboard up, the lines and the submit note stay visible', async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 400 });
      await open(page, lang, w.crime);
      await expect(page.locator('#crime')).toBeInViewport({ ratio: 1 });
      await expect(button(page, w.submit)).toBeInViewport({ ratio: 1 });
      await expectNoOverflow(page);
    });

    test('markup in a confession is shown as text', async ({ page }) => {
      const attack = '<img src=x onerror="window.hit=1"> <script>window.hit=2</script>';
      await toVerdict(page, lang, attack);
      await expect(page.locator('.crime')).toContainText(attack);
      expect(await page.evaluate(() => [document.querySelectorAll('.sheet img, .sheet script').length, 'hit' in window])).toEqual([0, false]);
    });

    test('something serious gets no hearing, no GUILTY and no sound', async ({ page }) => {
      await page.addInitScript(() => {
        const count = window as unknown as { sounds: number };
        count.sounds = 0;
        for (const proto of [AudioBufferSourceNode.prototype, OscillatorNode.prototype] as AudioScheduledSourceNode[]) {
          const start = proto.start;
          proto.start = function (this: AudioScheduledSourceNode, ...args: []) {
            count.sounds++;
            start.apply(this, args);
          };
        }
      });
      await open(page, lang, w.serious);
      await button(page, w.submit).click();
      await expect(page.locator('.sheet')).toHaveAttribute('data-screen', 'serious');
      await expect(page.locator('.guilty')).toBeHidden();
      await expect(page.locator('.message')).toBeInViewport({ ratio: 1 });
      await expectNoOverflow(page);
      await page.waitForTimeout(600);
      expect(await page.evaluate(() => (window as unknown as { sounds: number }).sounds)).toBe(0);
      await button(page, w.back).click();
      await expect(button(page, w.confess)).toBeVisible();
    });

    test('switching language keeps the same verdict', async ({ page }) => {
      await toVerdict(page, lang);
      const before = await page.locator('.sentence').innerText();
      const other = lang === 'en' ? 'bn' : 'en';
      await button(page, other === 'bn' ? 'বাংলা' : 'EN').click();
      await expect(page.getByRole('heading', { name: words[other].guilty })).toBeVisible();
      await expect(page.locator('.sentence')).not.toHaveText(before);
      await button(page, lang === 'bn' ? 'বাংলা' : 'EN').click();
      await expect(page.locator('.sentence')).toHaveText(before, { useInnerText: true });
      expect(await page.locator('.draft').count()).toBe(0);
    });

    test('browser back returns to the start', async ({ page }) => {
      await toVerdict(page, lang);
      await page.goBack();
      await expect(page.locator('.sheet')).toHaveAttribute('data-screen', 'start');
      await expect(button(page, w.confess)).toBeVisible();
      await page.goForward();
      await expect(page.locator('#crime')).toBeVisible();
    });

    test('reduced motion: no drawing, no shake, straight fade to the verdict', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(`/trial/?lang=${lang}`);
      expect(await page.locator('.draft').count()).toBe(0);
      await open(page, lang, w.crime);
      await button(page, w.submit).click();
      await expect(page.locator('.sheet')).toHaveAttribute('data-screen', 'verdict', { timeout: 1500 });
      await expect(page.locator('.guilty')).toHaveCSS('opacity', '1');
      await expect(page.locator('.sheet')).not.toHaveClass(/shake/);
    });

    test('the mute choice is remembered', async ({ page }) => {
      await page.goto(`/trial/?lang=${lang}`);
      await expect(button(page, w.mute)).toHaveAttribute('aria-pressed', 'false');
      await button(page, w.mute).click();
      await page.reload();
      await expect(button(page, w.mute)).toHaveAttribute('aria-pressed', 'true');
    });

    test('works where there is no audio at all', async ({ page }) => {
      await page.addInitScript(() => {
        Object.defineProperty(window, 'AudioContext', { value: undefined });
      });
      await toVerdict(page, lang);
    });

    test('typed text never reaches a system font', async ({ page }) => {
      await toVerdict(page, lang, 'ami gym e jai nai। একদিনও না, “seen” 2026 ৳');
      await page.evaluate(() => document.fonts.ready);
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('DOM.enable');
      await cdp.send('CSS.enable');
      const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
      const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '.ruling span, .ruling b, .crime, .guilty, .again, .save' });
      expect(nodeIds.length).toBeGreaterThan(10);
      for (const nodeId of nodeIds) {
        const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
        expect(fonts.filter((f) => !f.isCustomFont)).toEqual([]);
      }
    });
  });
}
