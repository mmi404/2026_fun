/** The share pictures and the counters, on the real Worker under the site's own headers. */
import { expect, test, type Browser, type Page } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { ANSWERS } from '../src/server/answers';
import { SIZES, expectNoOverflow } from './helpers';

test.describe.configure({ mode: 'parallel' });

const site = `http://localhost:${Number(process.env.E2E_PORT ?? 4173) + 1000}`;
/** where to leave the pictures, for looking at */
const SHOTS = process.env.BOMB_SHOTS;

interface Sent {
  text: string;
  name: string;
  data: string;
  width: number;
  height: number;
}

async function phone(browser: Browser, size: (typeof SIZES)[number], { share = true, private_ = false } = {}) {
  const context = await browser.newContext({ viewport: size, deviceScaleFactor: 2, acceptDownloads: true });
  await context.addInitScript(
    ({ share, private_ }) => {
      const seen = window as unknown as { last?: string; sent?: unknown; violations: string[] };
      seen.violations = [];
      addEventListener('securitypolicyviolation', (e) => seen.violations.push(`${e.violatedDirective} ${e.blockedURI}`));
      if (private_) Object.defineProperty(navigator, 'globalPrivacyControl', { value: true });
      if (share) {
        navigator.canShare = () => true;
        navigator.share = async (data) => {
          const file = data!.files?.[0];
          if (!file) return;
          // recorded, and whether the tap was still in hand
          const active = navigator.userActivation.isActive;
          const { width, height } = await createImageBitmap(file);
          const url = await new Promise<string>((done) => {
            const reader = new FileReader();
            reader.onload = () => done(reader.result as string);
            reader.readAsDataURL(file);
          });
          seen.sent = { text: data!.text, name: file.name, data: url, width, height, active };
        };
      } else {
        Object.defineProperty(navigator, 'canShare', { value: undefined });
      }
      const real = window.fetch;
      window.fetch = async (...args) => {
        const reply = await real(...args);
        seen.last = await reply.clone().text();
        return reply;
      };
    },
    { share, private_ },
  );
  const page = await context.newPage();
  const problems: string[] = [];
  const beacons: string[] = [];
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
  page.on('pageerror', (e) => problems.push(e.message));
  const calls: string[] = [];
  page.on('request', (r) => {
    if (!r.url().includes('/api/bomb/')) return;
    calls.push(r.url().split('/').pop()!);
    if (r.url().endsWith('/tally')) beacons.push(r.postData() ?? '');
  });
  return { context, page, problems, calls, beacons };
}

async function answer(page: Page, survive: boolean) {
  await expect(page.locator('.choice')).toHaveCount(3);
  const { view } = JSON.parse(await page.evaluate(() => (window as unknown as { last: string }).last));
  const { id, options, flipped } = view.question;
  const sensible = String(ANSWERS[id as keyof typeof ANSWERS]);
  const pick = options.find((o: string) => (o === sensible) === (survive !== Boolean(flipped)));
  await page.locator(`.choice[data-option="${pick}"]`).click();
}

async function picture(page: Page, button: string, file: string): Promise<Sent & { active: boolean }> {
  await page.getByRole('button', { name: button }).click();
  await page.waitForFunction(() => 'sent' in window);
  const sent = await page.evaluate(() => (window as unknown as { sent: Sent & { active: boolean } }).sent);
  if (SHOTS) writeFileSync(`${SHOTS}/${file}.jpg`, Buffer.from(sent.data.split(',')[1]!, 'base64'));
  return sent;
}

/** As a phone does when the player leaves. */
const leave = (page: Page) => page.evaluate(() => dispatchEvent(new Event('pagehide')));
const violations = (page: Page) => page.evaluate(() => (window as unknown as { violations: string[] }).violations);

const WORDS = {
  en: { light: 'Light a bomb', send: 'Send a picture', save: 'Save the picture', saved: 'Saved', pass: 'Pass it on', again: 'Start a new bomb', game: /\bgame\b/i },
  bn: { light: 'একটা বোম ধরাও', send: 'ছবি পাঠাও', save: 'ছবিটা সেভ করো', saved: 'সেভ হয়েছে', pass: 'পাস করো', again: 'নতুন বোম ধরাও', game: /গেম/ },
};

for (const lang of ['en', 'bn'] as const) {
  const words = WORDS[lang];
  const size = SIZES[lang === 'en' ? 1 : 0];
  const other = SIZES[lang === 'en' ? 0 : 1];

  test(`${lang}: survived, a picture is sent and one beacon counts it`, async ({ browser }) => {
    const { context, page, problems, calls, beacons } = await phone(browser, size);
    await page.goto(`${site}/bomb/?lang=${lang}`);
    await page.getByRole('button', { name: words.light }).click();
    await answer(page, true);
    // passing on is still the thing to do
    await expect(page.locator('.actions .primary')).toHaveText(words.pass);
    await expect(page.getByRole('button', { name: words.send })).toBeEnabled();
    await expectNoOverflow(page);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/screen-${lang}-passed.png` });
    const sent = await picture(page, words.send, `card-safe-${lang}`);
    expect(sent).toMatchObject({ width: 1080, height: 1920, name: 'pass-the-bomb-game.jpg', active: true });
    expect(sent.text).toMatch(words.game);
    expect(sent.data.length * 0.75).toBeLessThan(1_000_000);
    await leave(page);
    await leave(page);
    await expect.poll(() => beacons.map((b) => JSON.parse(b))).toEqual([{ lit: 1, passes: 1, cards: 1 }]);
    // what one play asks of the Worker
    expect(calls).toEqual(['new', 'answer', 'tally']);
    expect(await violations(page)).toEqual([]);
    expect(problems).toEqual([]);
    await context.close();
  });

  test(`${lang}: blown up, the picture is saved where files cannot be shared`, async ({ browser }) => {
    const { context, page, problems, calls, beacons } = await phone(browser, other, { share: false });
    await page.goto(`${site}/bomb/?lang=${lang}`);
    await page.getByRole('button', { name: words.light }).click();
    await answer(page, false);
    await expect(page.locator('.boom-actions .primary')).toHaveText(words.again);
    const button = page.getByRole('button', { name: words.save });
    await expect(button).toBeEnabled();
    await expect(button).toBeInViewport({ ratio: 1 });
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity));
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/screen-${lang}-boom.png` });
    const [download] = await Promise.all([page.waitForEvent('download'), button.click()]);
    expect(download.suggestedFilename()).toBe('pass-the-bomb-game.jpg');
    if (SHOTS) await download.saveAs(`${SHOTS}/card-boom-${lang}.jpg`);
    await expect(page.getByRole('button', { name: words.saved })).toBeVisible();
    await leave(page);
    await expect.poll(() => beacons.map((b) => JSON.parse(b))).toEqual([{ lit: 1, booms: 1, cards: 1 }]);
    expect(calls).toEqual(['new', 'answer', 'tally']);
    expect(await violations(page)).toEqual([]);
    expect(problems).toEqual([]);
    await context.close();
  });
}

test('asked not to be tracked: nothing is counted', async ({ browser }) => {
  const { context, page, calls } = await phone(browser, SIZES[0], { private_: true });
  await page.goto(`${site}/bomb/?lang=en`);
  await page.getByRole('button', { name: 'Light a bomb' }).click();
  await answer(page, true);
  await expect(page.getByRole('button', { name: 'Pass it on' })).toBeVisible();
  await leave(page);
  await page.waitForTimeout(300);
  expect(calls).toEqual(['new', 'answer']);
  await context.close();
});

test('too many new bombs in a minute: a breather, and a practice cracker', async ({ browser }) => {
  const { context, page } = await phone(browser, SIZES[1]);
  await page.route('**/api/bomb/new', (route) => route.fulfill({ status: 429, contentType: 'application/json', body: '{"error":"slow-down"}' }));
  await page.goto(`${site}/bomb/?lang=bn`);
  await page.getByRole('button', { name: 'একটা বোম ধরাও' }).click();
  await expect(page.getByRole('heading', { name: 'আস্তে, বাঘমামা' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'প্র্যাকটিস পটকা খেলো' })).toBeVisible();
  await expectNoOverflow(page);
  await context.close();
});
