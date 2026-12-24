import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { button, collectErrors, expectNoOverflow, words } from './helpers';

const sue = {
  en: {
    open: 'or sue a friend', again: 'Sue a friend', file: 'File the case', send: 'Send the summons', plead: 'Plead guilty', innocent: 'I’m innocent', counter: 'Counter-sue',
    else: 'Sue someone else', own: 'Confess your own', sued: 'you have been sued', by: (n: string) => `sued by ${n}`, someone: 'a concerned friend', joke: /joke/, wet: /got wet in the rain/,
    a: 'Nadia', b: 'Rafi', charge: 'Borrowed my charger in March and kept it', back: 'Never once paid for the tea',
  },
  bn: {
    open: 'অথবা বন্ধুর নামে মামলা করুন', again: 'বন্ধুর নামে মামলা করুন', file: 'মামলা ঠুকে দিন', send: 'সমন পাঠান', plead: 'দোষ স্বীকার করছি', innocent: 'আমি নির্দোষ', counter: 'পাল্টা মামলা',
    else: 'আরেকজনের নামে মামলা করুন', own: 'নিজের দোষ স্বীকার করুন', sued: 'আপনার নামে মামলা হয়েছে', by: (n: string) => `${n} মামলা করেছে`, someone: 'একজন চিন্তিত বন্ধু', joke: /মজা/, wet: /বৃষ্টিতে ভিজে গেছে/,
    a: 'নাদিয়া', b: 'রাফি', charge: 'মার্চ মাসে চার্জার ধার নিয়ে আর দেয়নি', back: 'চায়ের বিল কোনোদিন দেয় না',
  },
} as const;
type Lang = keyof typeof sue;

interface Shared { title: string; text: string; url: string; inTap: boolean }

/** A share sheet that remembers what it was given, and whether the tap was still being handled. */
async function withShare(context: BrowserContext): Promise<void> {
  await context.addInitScript(() => {
    const shared: unknown[] = [];
    Object.assign(window, { shared });
    let inTap = false;
    addEventListener('click', () => (inTap = true), true);
    addEventListener('click', () => (inTap = false));
    Object.defineProperty(Navigator.prototype, 'share', { configurable: true, value: async (data: object) => void shared.push({ ...data, inTap }) });
    Object.defineProperty(Navigator.prototype, 'canShare', { configurable: true, value: () => true });
  });
}

const screenIs = (page: Page, screen: string) => expect(page.locator('.sheet')).toHaveAttribute('data-screen', screen);

async function write(page: Page, friend: string, charge: string, from?: string): Promise<void> {
  await page.locator('#friend').fill(friend);
  if (from !== undefined) await page.locator('#from').fill(from);
  await page.locator('#deed').fill(charge);
}

/** Files the case on screen, sends it, and gives back what the share sheet got. */
async function fileAndSend(page: Page, lang: Lang): Promise<Shared> {
  await button(page, sue[lang].file).click();
  await screenIs(page, 'sent');
  await button(page, sue[lang].send).click();
  return page.evaluate(() => (window as unknown as { shared: Shared[] }).shared.at(-1)!);
}

async function linkTo(page: Page, lang: Lang, friend: string = sue[lang].b, charge: string = sue[lang].charge, from: string = sue[lang].a): Promise<string> {
  await page.goto(`/trial/?lang=${lang}`);
  await button(page, sue[lang].open).click();
  await write(page, friend, charge, from);
  return (await fileAndSend(page, lang)).url;
}

export function sueTests(lang: Lang): void {
  const s = sue[lang];
  const other: Lang = lang === 'en' ? 'bn' : 'en';
  const toggle = (l: Lang) => (l === 'bn' ? 'বাংলা' : 'EN');

  test.describe(lang, () => {
    test('the whole loop: sue, open, counter-sue, and back to the first person', async ({ browser }) => {
      const sent: string[] = [];
      const errors: string[][] = [];
      const phone = async () => {
        const context = await browser.newContext();
        await withShare(context);
        // what leaves the phone: the address without its fragment, headers and any body
        context.on('request', (r) => sent.push(decodeURIComponent(r.url().split('#')[0]!) + (r.postData() ?? '') + (r.headers().referer ?? '')));
        const page = await context.newPage();
        errors.push(collectErrors(page));
        return page;
      };
      const first = await phone();
      const friend = await phone();

      const url = await linkTo(first, lang);
      const shared = await first.evaluate(() => (window as unknown as { shared: Shared[] }).shared[0]!);
      expect(shared.inTap).toBe(true);
      expect(shared.text).toContain(s.b);
      expect(url).toMatch(/\/trial\/#s=[A-Za-z0-9_-]+z$/);

      await friend.goto(url);
      await screenIs(friend, 'summons');
      await expect(friend.locator('html')).toHaveAttribute('lang', lang); // the link's, with no choice saved
      await expect(friend.locator('.summons h2')).toContainText(`${s.b},`);
      await expect(friend.locator('.summons h2')).toContainText(s.sued);
      await expect(friend.locator('.by')).toContainText(s.a);
      await expect(friend.locator('.deed-text')).toHaveText(s.charge);
      await expect(friend.locator('.joke')).toContainText(s.joke);
      for (const part of ['.summons h2', '.deed', '.plead', '.counter', '.joke']) await expect(friend.locator(part)).toBeInViewport({ ratio: 1 });
      expect(await friend.locator('.draft').count()).toBe(0);

      await button(friend, s.counter).click();
      await expect(friend.locator('#friend')).toHaveValue(s.a);
      await expect(friend.locator('#from')).toHaveValue(s.b);
      await expect(friend.locator('#deed')).toHaveValue('');
      expect(await friend.evaluate(() => location.hash)).toBe('');
      await friend.locator('#deed').fill(s.back);
      const back = (await fileAndSend(friend, lang)).url;

      // the first person opens the answer in the tab that is still running the game
      await first.goto(back);
      await screenIs(first, 'summons');
      await expect(first.locator('.summons h2')).toContainText(`${s.a},`);
      await expect(first.locator('.round')).toContainText(lang === 'en' ? 'round 1' : 'রাউন্ড ১');
      await button(first, s.plead).click();
      await screenIs(first, 'hearing');
      await button(first, words[lang].skip).click();
      await expect(first.locator('.crime')).toContainText(s.by(s.b));
      await expect(first.locator('.crime')).toContainText(s.back);
      await expect(first.locator('.sheet')).toHaveClass(/pictured/);
      await expect(button(first, s.else)).toBeInViewport({ ratio: 1 });
      await button(first, s.else).click();
      await expect(first.locator('#from')).toHaveValue(s.a);
      await expect(first.locator('#friend')).toHaveValue('');

      const secrets = [s.charge, s.back, new URL(url).hash.slice(3), new URL(back).hash.slice(3)];
      expect(sent.length).toBeGreaterThan(5);
      expect(sent.filter((r) => secrets.some((secret) => r.includes(secret)))).toEqual([]);
      expect(errors.flat()).toEqual([]);
    });

    test('innocent, guilty anyway; reload, back, language and a fresh confession all behave', async ({ page, context }) => {
      await withShare(context);
      const errors = collectErrors(page);
      const url = await linkTo(page, lang, s.b, s.charge, '');
      await page.goto('about:blank');
      await page.goto(url);
      await expect(page.locator('.by')).toContainText(s.someone);
      await page.reload();
      await screenIs(page, 'summons');
      await button(page, toggle(other)).click();
      await expect(page.locator('.summons h2')).toContainText(sue[other].sued);
      await button(page, toggle(lang)).click();

      await button(page, s.innocent).click();
      await screenIs(page, 'objection');
      const retort = await page.locator('.retort').innerText();
      expect(retort.length).toBeGreaterThan(10);
      await button(page, toggle(other)).click();
      await expect(page.locator('.retort')).not.toHaveText(retort);
      await button(page, toggle(lang)).click();
      await screenIs(page, 'hearing'); // by itself
      await button(page, words[lang].skip).click();
      await expect(page.locator('.crime')).toContainText(s.by(s.someone));
      const sentence = await page.locator('.sentence').innerText();
      await button(page, toggle(other)).click();
      await expect(page.locator('.crime')).toContainText(sue[other].by(sue[other].someone));
      await button(page, toggle(lang)).click();

      await button(page, s.else).click();
      await button(page, toggle(other)).click();
      await expect(page.locator('.file')).toContainText(sue[other].file);
      await button(page, toggle(lang)).click();
      await page.goBack(); // to the verdict as it was
      await screenIs(page, 'verdict');
      await expect(page.locator('.sentence')).toHaveText(sentence, { useInnerText: true });
      await page.goBack();
      await screenIs(page, 'summons');
      await page.goForward();
      await screenIs(page, 'verdict');

      await button(page, s.own).click();
      await screenIs(page, 'confess');
      expect(await page.evaluate(() => location.hash)).toBe('');
      await page.goBack();
      await screenIs(page, 'summons');
      expect(errors).toEqual([]);
    });

    test('the summons and every suing screen fit at 320 and 360', async ({ page, context }) => {
      await withShare(context);
      const name = lang === 'en' ? 'Wwwwwwwwwwwwwwwwwwww' : 'মমমমমমমমমমমমমমমমমমমম';
      const charge = (lang === 'en' ? 'W'.repeat(140) : 'ঘুমিয়েছিলাম'.repeat(12)).slice(0, 140);
      for (const size of [{ width: 360, height: 740 }, { width: 320, height: 568 }]) {
        await page.setViewportSize(size);
        const url = await linkTo(page, lang, name, charge, name);
        await expectNoOverflow(page);
        await page.getByRole('button', { name: lang === 'en' ? 'Change it' : 'একটু বদলাই' }).click();
        await expect(page.locator('#deed')).toHaveValue(charge);
        await expectNoOverflow(page);
        await page.goto(url);
        await screenIs(page, 'summons');
        await expectNoOverflow(page);
        await button(page, s.innocent).click();
        await expectNoOverflow(page);
        await page.locator('.retort').click(); // a tap gets past it
        await screenIs(page, 'hearing');
        await button(page, words[lang].skip).click();
        await expectNoOverflow(page);
      }
      // the verdict screen's two main notes, side by side, without scrolling on a common phone
      await page.setViewportSize({ width: 360, height: 740 });
      await page.goto(`/trial/?lang=${lang}`);
      await button(page, words[lang].confess).click();
      await page.locator('#crime').fill(words[lang].crime);
      await button(page, words[lang].submit).click();
      await button(page, words[lang].skip).click();
      await expect(button(page, s.again)).toBeInViewport({ ratio: 1 });
      await expect(button(page, words[lang].again)).toBeInViewport({ ratio: 1 });
      const share = (await page.locator('.share').boundingBox())!;
      const suing = (await page.locator('.ruling .sue').boundingBox())!;
      expect(suing.x).toBeGreaterThan(share.x + share.width - 4);
      expect(Math.abs(suing.y - share.y)).toBeLessThan(12);
    });

    test('a damaged link says so and the game goes on', async ({ page }) => {
      const errors = collectErrors(page);
      await page.goto(`/trial/?lang=${lang}#s=AQAAAAEEUmFm`);
      await screenIs(page, 'start');
      await expect(page.locator('.quip')).toContainText(s.wet);
      expect(await page.evaluate(() => location.hash)).toBe('');
      await button(page, words[lang].confess).click();
      await screenIs(page, 'confess');
      await expect(page.locator('.quip')).not.toHaveClass(/on/);
      expect(errors).toEqual([]);
    });

    test('something serious never becomes a link, nor is one shown', async ({ page, context }) => {
      await withShare(context);
      await page.goto(`/trial/?lang=${lang}`);
      for (const [friend, charge] of [[s.b, words[lang].serious], [words[lang].serious, s.charge]] as const) {
        await button(page, s.open).click();
        await write(page, friend.slice(0, 20), charge);
        // a name is cut at twenty letters, so type a short heavy one where it goes
        if (friend !== s.b) await page.locator('#friend').fill(lang === 'en' ? 'suicide' : 'আত্মহত্যা');
        await button(page, s.file).click();
        await screenIs(page, 'serious');
        await expect(page.locator('.message')).toBeInViewport({ ratio: 1 });
        await expect(button(page, s.send)).toBeHidden();
        await button(page, words[lang].back).click();
        await screenIs(page, 'start');
      }
      expect(await page.evaluate(() => (window as unknown as { shared: unknown[] }).shared.length)).toBe(0);
    });
  });
}

export { linkTo, screenIs, sue, write };
