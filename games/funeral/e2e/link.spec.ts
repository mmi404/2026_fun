import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fateIds, NOTES } from '../src/fate';
import { BANK } from '../src/fate/bank';
import { encode, type Funeral } from '../src/link';
import { strings } from '../src/strings';
import { arrange, collectErrors, expectNoOverflow, expectOwnFonts, noSideScroll, open, SIZES } from './helpers';

test.describe.configure({ mode: 'parallel' });
test.use({ contextOptions: { reducedMotion: 'reduce' } });

const LONG = {
  en: 'Wake up early, walk to the park, read twenty pages and never look at my phone',
  bn: 'প্রতিদিন ভোরে উঠে পার্কে হাঁটব, বিশ পাতা বই পড়ব আর ফোনের দিকে তাকাবই না',
};
const funeral = (more: Partial<Funeral>): string => encode({ lang: 'en', text: 'Go to the gym', id: 'gym-1', confirmed: true, ...more });
const goto = (page: Page, hash: string) => page.evaluate((h) => void (location.hash = h), hash);
/* the longest of each field, and the longest altogether */
const size = (lines: readonly string[]) => lines.reduce((n, s) => n + [...s].length, 0);
const longest = (lang: 'en' | 'bn') => {
  const all = Object.entries(BANK).flatMap(([category, list]) => list.map((e, i) => ({ id: `${category}-${i + 1}`, lines: e[lang] })));
  return [
    ...[0, 1, 2].map((part) => [...all].sort((a, b) => [...b.lines[part]!].length - [...a.lines[part]!].length)[0]!.id),
    ...[...all].sort((a, b) => size(b.lines) - size(a.lines)).slice(0, 3).map((x) => x.id),
  ];
};

/** Saves the card and returns the picture's size and bytes. */
async function savePicture(page: Page) {
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('.save').click()]);
  const bytes = readFileSync((await download.path())!);
  const dimensions = await page.evaluate(async (data) => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(data)], { type: 'image/jpeg' }));
    return [bitmap.width, bitmap.height];
  }, [...bytes]);
  return { name: download.suggestedFilename(), dimensions, length: bytes.length };
}

for (const lang of ['en', 'bn'] as const) {
  const t = strings[lang];

  test.describe(lang, () => {
    for (const viewport of SIZES) {
      test(`the longest invitations fit at ${viewport.width}x${viewport.height}`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await open(page, lang);
        for (const id of longest(lang)) {
          await goto(page, funeral({ lang, text: LONG[lang], id }));
          await expect(page.locator('.opening')).toHaveText(t.invited);
          await expect(page.locator('.name')).toContainText(LONG[lang].slice(0, 12));
          await expectNoOverflow(page);
          await expect(page.locator('.card')).toBeInViewport({ ratio: 1 });
          await expect(page.locator('.own')).toBeInViewport({ ratio: 1 });
        }
        await expectOwnFonts(page);
      });
    }

    test('every set fits on the small phone', async ({ page }) => {
      await page.setViewportSize(SIZES[1]!);
      await open(page, lang);
      const links = fateIds.map((id) => [id, funeral({ lang, text: LONG[lang], id })] as const);
      const spilled = await page.evaluate(async (all) => {
        const bad: string[] = [];
        for (const [id, hash] of all) {
          const changed = new Promise((done) => addEventListener('hashchange', done, { once: true }));
          location.hash = hash;
          await changed;
          const rules = document.querySelector('.card .rules')!;
          if (rules.scrollHeight > rules.clientHeight + 1 || rules.scrollWidth > rules.clientWidth + 1 || document.querySelector('.emboss')!.clientHeight < 40) bad.push(id);
        }
        return bad;
      }, links);
      expect(spilled).toEqual([]);
    });

    test('the card goes to a friend and comes back the same', async ({ page, context, browser }) => {
      const errors = collectErrors(page);
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await open(page, lang);
      await arrange(page, lang === 'en' ? 'Go to the gym every day' : 'আমি রোজ সকালে জিমে যাব।');
      const sent = await page.locator('.name, .died, .cause-text, .epitaph, .survived-text').allTextContents();
      await page.locator('.copy').click();
      await expect(page.locator('.status')).toHaveText(t.copied);
      const url = await page.evaluate(() => navigator.clipboard.readText());
      expect(url).toContain('/funeral/#f=');
      expect(url).not.toContain('gym');

      const friend = await browser.newPage({ viewport: SIZES[1]!, locale: lang === 'en' ? 'bn-BD' : 'en-GB' });
      const theirs = collectErrors(friend);
      await friend.goto(url);
      await expect(friend.locator('html')).toHaveAttribute('lang', lang);
      await expect(friend.locator('.opening')).toHaveText(t.invited);
      expect(await friend.locator('.name, .died, .cause-text, .epitaph, .survived-text').allTextContents()).toEqual(sent);
      await expect(friend.locator('.send')).toBeHidden();
      await expectNoOverflow(friend);
      await friend.locator('.own').click();
      await expect(friend.locator('#resolution')).toHaveValue('');
      expect(new URL(friend.url()).hash).toBe('');
      expect([...errors, ...theirs]).toEqual([]);
      await friend.close();
    });

    test('the picture is 1080 by 1920, and share is called inside the tap with it', async ({ page }) => {
      await page.addInitScript(() => {
        navigator.canShare = () => true;
        navigator.share = async (data) => {
          Object.assign(window, {
            shared: { active: navigator.userActivation.isActive, files: data?.files?.map((f) => f.type), text: data?.text },
          });
        };
      });
      const errors = collectErrors(page);
      await open(page, lang);
      await arrange(page, LONG[lang]);
      if (await page.locator('.ordinary').isVisible()) await page.locator('.ordinary').click();
      const picture = await savePicture(page);
      expect(picture.name).toBe('mourning-card.jpg');
      expect(picture.dimensions).toEqual([1080, 1920]);
      expect(picture.length).toBeLessThan(1_000_000);
      await expect(page.locator('.status')).toHaveText(t.saved);
      await page.locator('.send').click();
      const shared = await page.evaluate(() => (window as unknown as { shared: { active: boolean; files: string[]; text: string } }).shared);
      expect(shared.active).toBe(true);
      expect(shared.files).toEqual(['image/jpeg']);
      expect(shared.text).toContain(t.shareText);
      expect(shared.text).toContain('#f=');
      expect(errors).toEqual([]);
    });

    test('without a share sheet, send saves the card and copies the link', async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await page.addInitScript(() => Object.assign(navigator, { share: undefined }));
      await open(page, lang);
      await arrange(page, lang === 'en' ? 'Sleep before midnight' : 'রাত বারোটার আগে ঘুমাব');
      const [download] = await Promise.all([page.waitForEvent('download'), page.locator('.send').click()]);
      expect(download.suggestedFilename()).toBe('mourning-card.jpg');
      await expect(page.locator('.status')).toHaveText(t.savedCopied);
    });

    test('links with refused or unconfirmed words show no card and no joke', async ({ page }) => {
      const errors = collectErrors(page);
      const asked: string[] = [];
      page.on('request', (r) => r.url().includes('picture') && asked.push(r.url()));
      await open(page, lang);
      const care = lang === 'en' ? 'i want to die' : 'আমি আর বাঁচতে চাই না';
      const cases = [
        { hash: funeral({ lang, text: care }), words: care, message: NOTES.care[lang] },
        { hash: funeral({ lang, text: 'be braver somehow', confirmed: false }), words: 'braver', message: t.broken },
        { hash: funeral({ lang, text: 'get out of this marriage alive', confirmed: false }), words: 'marriage', message: t.broken },
        { hash: funeral({ lang, text: 'Quit smoking' }), words: 'smoking', message: t.broken },
        { hash: funeral({ lang, text: 'Rahim' }), words: 'Rahim', message: t.broken },
        { hash: `${funeral({ lang }).slice(0, -6)}z`, words: 'gym', message: t.broken },
        { hash: '#f=<script>alert(1)</script>z', words: 'script', message: t.broken },
        { hash: '#f=%E0%A4%A', words: 'E0', message: t.broken },
      ];
      for (const { hash, words, message } of cases) {
        /* from a card, so the change is seen to clear it */
        await goto(page, funeral({ lang }));
        await expect(page.locator('.card')).toBeVisible();
        await goto(page, hash);
        await expect(page.locator('.note-text')).toHaveText(message);
        await expect(page.locator('.card')).toBeHidden();
        await expect(page.locator('.foot')).toBeHidden();
        expect(await page.locator('.note').innerText()).not.toContain(words);
        expect(await page.title()).toBe('Goodbye 2026');
      }
      await noSideScroll(page);
      expect(asked).toEqual([]);
      /* a confirmed link to a question-worthy resolution is honoured, and markup stays text */
      await goto(page, funeral({ lang, text: '<img src=x onerror=alert(1)>', id: 'general-1' }));
      await expect(page.locator('.name')).toContainText('<img', { ignoreCase: true });
      await expect(page.locator('.rules img')).toHaveCount(0);
      expect(errors).toEqual([]);
    });
  });
}
