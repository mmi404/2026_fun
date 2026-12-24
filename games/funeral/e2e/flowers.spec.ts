import { expect, test, type Page } from '@playwright/test';
import { NOTES } from '../src/fate';
import { CONDOLENCES, FLOWERS } from '../src/flowers/list';
import { encode } from '../src/link';
import { strings } from '../src/strings';
import { arrange, collectErrors, expectNoOverflow, expectOwnFonts, noSideScroll, open, SIZES } from './helpers';

test.describe.configure({ mode: 'parallel' });
test.use({ contextOptions: { reducedMotion: 'reduce' } });

const GYM = { en: 'Go to the gym', bn: 'রোজ জিমে যাব' };
const link = (lang: 'en' | 'bn', text: string = GYM[lang]) => encode({ lang, text, id: 'gym-2', confirmed: true, salt: 'AAAAAAAA' });
const sent = (n: number) => Array.from({ length: n }, (_, i) => ({ flower: 'rose', words: 'plan', seq: n - i }));

/** Stands in for the Worker, and notes every request made to it. */
async function florist(page: Page, total: number, off = false) {
  const calls: { method: string; key: string; body?: Record<string, string> }[] = [];
  await page.route('**/api/funeral/flowers/**', (route) => {
    const request = route.request();
    const body = request.method() === 'POST' ? request.postDataJSON() : undefined;
    calls.push({ method: request.method(), key: request.url().split('/').pop()!, body });
    if (off) return route.fulfill({ status: 500, body: '<html>broken</html>' });
    if (!body) return route.fulfill({ json: { total, flowers: sent(Math.min(total, 40)) } });
    const mine = { flower: body.flower, words: body.words, seq: total + 1 };
    return route.fulfill({ json: { total: total + 1, flowers: [mine, ...sent(Math.min(total, 39))], mine } });
  });
  return calls;
}

for (const lang of ['en', 'bn'] as const) {
  const t = strings[lang];
  const number = (n: number) => (lang === 'bn' ? String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]!) : String(n));

  test.describe(lang, () => {
    test('a friend lays one flower: one read, one write, and it is still there after', async ({ page }) => {
      const errors = collectErrors(page);
      const calls = await florist(page, 7);
      await open(page, lang, link(lang));
      await expect(page.locator('.see')).toHaveText(t.sentMany.replace('{n}', number(7)));
      await expect(page.locator('.book li')).toHaveCount(7);
      await expect(page.locator('.sprig')).toHaveCount(3);
      await page.locator('.lay').click();
      await expect(page.locator('.book')).toBeHidden();
      await page.locator('.flowers label', { hasText: FLOWERS.tuberose[lang] }).click();
      await page.getByText(CONDOLENCES.monday[lang]).click();
      await page.locator('.lay-it').click();
      await expect(page.locator('.see')).toHaveText(t.sentMany.replace('{n}', number(8)));
      await expect(page.locator('.lay')).toBeHidden();
      await expect(page.locator('.book .said').first()).toHaveText(CONDOLENCES.monday[lang]);
      expect(calls.map((c) => c.method)).toEqual(['GET', 'POST']);
      expect(calls[1]!.body).toMatchObject({ flower: 'tuberose', words: 'monday' });
      expect(Object.keys(calls[1]!.body!).sort()).toEqual(['device', 'flower', 'words']);
      expect(calls[0]!.key).toMatch(/^[A-Za-z0-9_-]{22}$/);
      expect(JSON.stringify(calls)).not.toContain(GYM[lang].split(' ')[0]);
      await page.reload();
      await expect(page.locator('.sprig')).toHaveCount(3);
      await expect(page.locator('.lay')).toBeHidden();
      expect(errors).toEqual([]);
    });

    for (const [at, viewport] of SIZES.entries()) {
      test(`every count and the choosing sheet fit at ${viewport.width}x${viewport.height}`, async ({ page }) => {
        await page.setViewportSize(viewport);
        for (const total of at ? [0, 40] : [1, 7, 500]) {
          await page.unrouteAll();
          await florist(page, total);
          await page.goto('about:blank');
          await open(page, lang, link(lang));
          const line = total === 0 ? t.noneYet : total === 1 ? t.sentOne : t.sentMany.replace('{n}', number(total));
          await expect(page.locator('.mourners')).toHaveText(line);
          await expect(page.locator('.card')).toBeInViewport({ ratio: 1 });
          await expect(page.locator('.lay')).toBeInViewport({ ratio: 1 });
          await expect(page.locator('.mourners')).toBeInViewport({ ratio: 1 });
          await expect(page.locator('.book li')).toHaveCount(Math.min(total, 40));
          if (total === 500) await expect(page.locator('.more')).toHaveText(t.more.replace('{n}', number(460)));
          await noSideScroll(page);
          // the posy never covers a word: no drawn part of it reaches down into the lettering
          const over = await page.evaluate(() => {
            const words = document.querySelector('.opening')!.getBoundingClientRect().top;
            const drawn = [...document.querySelectorAll('.sprig path')].map((p) => p.getBoundingClientRect().bottom);
            return Math.max(0, ...drawn) - words;
          });
          expect(over).toBeLessThan(6);
        }
        await page.locator('.lay').click();
        await expect(page.locator('.lay-it')).toBeInViewport({ ratio: 1 });
        await expect(page.locator('.flowers label')).toHaveCount(6);
        await expect(page.locator('.words-list label')).toHaveCount(16);
        expect((await page.locator('.words').boundingBox())!.height).toBeGreaterThan(80);
        await noSideScroll(page);
        await expectOwnFonts(page);
      });
    }

    test('server off: the card is whole, and a flower is laid in private and said to be', async ({ page }) => {
      const errors = collectErrors(page);
      const calls = await florist(page, 0, true);
      await open(page, lang, link(lang));
      await expect(page.locator('.opening')).toHaveText(t.invited);
      await expectNoOverflow(page);
      await page.locator('.lay').click();
      await expect(page.locator('.private')).toHaveText(t.privateNote);
      await expect(page.locator('.lay-it')).toHaveText(t.layPrivately);
      await page.locator('.lay-it').click();
      await expect(page.locator('.sprig')).toHaveCount(1);
      await expect(page.locator('.mourners')).toHaveText(t.privateLaid);
      await expect(page.locator('.book')).toBeHidden();
      expect(calls.map((c) => c.method)).toEqual(['GET']);
      expect(errors).toEqual([]);
    });

    test('the sender: no request until the card has been sent, then one on coming back', async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      const calls = await florist(page, 1);
      await open(page, lang);
      await arrange(page, GYM[lang]);
      await expect(page.locator('.mourners')).toBeEmpty();
      await page.locator('.copy').click();
      await expect(page.locator('.status')).toHaveText(t.copied);
      const url = await page.evaluate(() => navigator.clipboard.readText());
      expect(calls).toEqual([]);

      await open(page, lang);
      await expect(page.locator('.earlier')).toHaveText(t.earlier.replace('{n}', number(1)));
      await page.locator('.earlier').click();
      await page.locator('.kept button').click();
      await expect(page.locator('.opening')).toHaveText(t.opening);
      await expect(page.locator('.see')).toHaveText(t.sentOne);
      await expect(page.locator('.lay')).toBeHidden();
      await expect(page.locator('.send')).toBeVisible();
      expect(calls.map((c) => c.method)).toEqual(['GET']);

      // their own link is their own card
      await page.goto('about:blank');
      await page.goto(url);
      await expect(page.locator('.opening')).toHaveText(t.opening);
      await expect(page.locator('.book li')).toHaveCount(1);
      expect(calls.map((c) => c.method)).toEqual(['GET', 'GET']);
      expect(calls[1]!.key).toBe(calls[0]!.key);
    });

    test('no flowers on care, recovery, the question or a refused link', async ({ page }) => {
      const calls = await florist(page, 7);
      await open(page, lang);
      const cases = lang === 'en' ? ['i want to die', 'Quit smoking', 'be braver somehow'] : ['আমি আর বাঁচতে চাই না', 'সিগারেট ছাড়ব', 'রাগ কমাব'];
      for (const words of cases) {
        await open(page, lang);
        await arrange(page, words);
        for (const part of ['.laid .sprig', '.lay', '.see', '.book']) await expect(page.locator(part).first()).toBeHidden();
      }
      // from a card with flowers to one that must show none
      await page.goto('about:blank');
      await open(page, lang, link(lang));
      await expect(page.locator('.book li')).toHaveCount(7);
      await page.evaluate((h) => void (location.hash = h), link(lang, lang === 'en' ? 'i want to die' : 'আমি আর বাঁচতে চাই না'));
      await expect(page.locator('.note-text')).toHaveText(NOTES.care[lang]);
      for (const part of ['.sprig', '.book', '.lay', '.mourners']) await expect(page.locator(part).first()).toBeHidden();
      expect(calls).toHaveLength(1);
    });
  });
}

test('the black edge narrows with the days after the death', async ({ page }) => {
  await florist(page, 0);
  const edge = async (date: string) => {
    await page.clock.setFixedTime(new Date(`${date}T23:45:00`));
    await page.goto('about:blank');
    await open(page, 'en', link('en'));
    return page.locator('.card').evaluate((card) => [Number(card.style.getPropertyValue('--w')), parseFloat(getComputedStyle(card).paddingTop)]);
  };
  // gym-2 "Go to the gym" dies on 8 January
  const [before, on, half, after] = [await edge('2026-12-25'), await edge('2027-01-08'), await edge('2027-01-23'), await edge('2027-03-01')];
  expect([before[0], on[0], half[0], after[0]]).toEqual([1, 1, 0.5, 0]);
  expect(half[1]).toBeLessThan(on[1]!);
  expect(after[1]).toBe(4);
});

test('on the two quitting days the front page says so', async ({ page }) => {
  for (const [date, key] of [['2027-01-07', 'seasonBefore'], ['2027-01-08', 'seasonEighth'], ['2027-01-12', 'seasonTwelfth']] as const) {
    await page.clock.setFixedTime(new Date(`${date}T09:00:00`));
    await page.goto('/funeral/?lang=en');
    await expect(page.locator('.season')).toHaveText(strings.en[key]);
  }
});

test('the flower comes down slowly, and markup from a server or a link stays text', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.route('**/api/funeral/flowers/**', (route) =>
    route.fulfill({
      json: { total: 2, flowers: [{ flower: '<img src=x onerror=alert(1)>', words: 'plan' }, { flower: 'rose', words: '<b>hi</b>' }, { flower: 'lily', words: 'week' }] },
    }),
  );
  await open(page, 'en', link('en'));
  await expect(page.locator('.book li')).toHaveCount(1);
  await expect(page.locator('.book img, .book b')).toHaveCount(0);
  await page.locator('.lay').click();
  await page.unrouteAll();
  await florist(page, 1);
  await page.locator('.lay-it').click();
  await expect(page.locator('.sprig.descending')).toHaveCount(1);
});
