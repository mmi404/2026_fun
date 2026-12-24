import { expect, type Page, test } from '@playwright/test';
import { collectErrors, noSideways, ready } from './helpers';
import { serve } from './server';

test.use({ timezoneId: 'Asia/Dhaka' });
test.describe.configure({ mode: 'parallel' });

const MIDNIGHT = Date.parse('2026-12-31T18:00:00Z');
const at = (seconds: number) => new Date(MIDNIGHT + seconds * 1000).toISOString();

const words = {
  en: {
    order: 'Order this shell',
    message: 'Finally sleeping early.',
    place: 'Place the order',
    title: 'Dhaka · 2027',
    count: '3 fireworks for this midnight. Yours is one of them.',
    who: 'Yours · No. 3 · Dhaka',
    lost: 'In your own sky: the shared one is out of reach.',
    last: 'Last sky: Tokyo',
    watch: 'Watch your sky',
    again: 'Watch again',
    none: 'No one ordered for this midnight. This one is from the catalogue.',
  },
  bn: {
    order: 'এই বাজি অর্ডার করুন',
    message: 'এবার আগে ঘুমাবই, পাক্কা।',
    place: 'অর্ডার দিন',
    title: 'ঢাকা · ২০২৭',
    count: 'এই মাঝরাতে ৩টি বাজি। তার একটি আপনার।',
    who: 'আপনার · নং ৩ · ঢাকা',
    lost: 'আপনার নিজের আকাশে: সবার আকাশে পৌঁছানো গেল না।',
    last: 'শেষ আকাশ: টোকিও',
    watch: 'আপনার আকাশ দেখুন',
    again: 'আবার দেখুন',
    none: 'এই মাঝরাতে কেউ অর্ডার দেয়নি। এটি ক্যাটালগ থেকে।',
  },
} as const;

const hasOrder = (page: Page, number: number | null) =>
  page.addInitScript(
    (value) => localStorage.setItem('fun2026.firework.order', value),
    JSON.stringify({ shell: 'willow', message: 'sleep', zone: 360, number }),
  );

/** Pretends the tab has been put away or brought back. */
const hide = (page: Page, hidden: boolean) =>
  page.evaluate((state) => {
    Object.defineProperty(document, 'visibilityState', { value: state, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden ? 'hidden' : 'visible');

for (const lang of ['en', 'bn'] as const) {
  const w = words[lang];

  test(`${lang}: order, wait, and midnight turns the page to sky`, async ({ page }) => {
    const errors = collectErrors(page);
    const server = await serve(page, at(-150));
    server.fill(2);
    await page.clock.install();
    await ready(page, `/firework/?lang=${lang}&now=${at(-150)}`);
    await page.getByRole('button', { name: w.order }).click();
    await page.getByRole('radio', { name: w.message }).check();
    await page.getByRole('button', { name: w.place }).click();
    await expect(page.locator('.plate .number')).toContainText(lang === 'en' ? '3' : '৩');
    // into the last two minutes: the sky is asked for at a random moment in them
    server.setTime(at(-100));
    await page.clock.fastForward(35_000);
    await page.clock.fastForward(105_000);
    await expect.poll(() => server.calls.length).toBe(2);
    await expect(page.locator('.show')).toBeHidden();
    await page.clock.runFor(12_000);
    await expect(page.locator('.show-title')).toHaveText(w.title);
    await expect(page.locator('.show-count')).toHaveText(w.count);
    // the others first, then this phone's own, named
    await page.clock.runFor(13_000);
    await expect(page.locator('.show-line .who')).toHaveText(w.who);
    await expect(page.locator('.show-line .said')).toHaveText(w.message);
    await noSideways(page);
    expect(server.calls).toEqual(['POST order', 'GET sky/360']);
    expect(errors).toEqual([]);
  });

  test(`${lang}: with no server it still opens, in your own sky`, async ({ page }) => {
    await hasOrder(page, null);
    await ready(page, `/firework/?lang=${lang}&now=${at(-3)}`);
    await expect(page.locator('.show-count')).toHaveText(w.lost, { timeout: 15_000 });
    await expect(page.locator('.show-line .said')).toHaveText(w.message);
    if (lang === 'en') {
      await expect(page.locator('.show-end')).toBeVisible({ timeout: 15_000 });
      await page.getByRole('button', { name: w.again }).click();
      await expect(page.locator('.show-end')).toBeHidden();
    }
    await page.locator('.show-close').click();
    await expect(page.locator('.plate .number')).toContainText('—');
  });

  test(`${lang}: between midnights, the last sky can be watched, and is asked for once`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const server = await serve(page, '2026-12-31T15:05:00Z');
    await ready(page, `/firework/?lang=${lang}&now=2026-12-31T15:05:00Z`);
    for (const size of [{ width: 320, height: 568 }, { width: 360, height: 740 }]) {
      await page.setViewportSize(size);
      await page.getByRole('button', { name: w.last }).click();
      await expect(page.locator('.show-count')).toHaveText(w.none);
      await expect(page.locator('.another option')).not.toHaveCount(0);
      await noSideways(page);
      await page.locator('.show-close').click();
      await expect(page.locator('.show')).toBeHidden();
    }
    expect(server.calls).toEqual(['GET sky/540']);
    expect(errors).toEqual([]);
  });
}

test('a tab asleep across midnight plays it all on waking', async ({ page }) => {
  const server = await serve(page, at(-200));
  server.fill(3);
  server.setTime(at(-4));
  await hasOrder(page, 3);
  await ready(page, `/firework/?lang=en&now=${at(-4)}`);
  await hide(page, true);
  await page.waitForTimeout(5500);
  await expect(page.locator('.show')).toBeHidden();
  await hide(page, false);
  await expect(page.locator('.show-count')).toHaveText(words.en.count);
  await expect(page.locator('.show')).toHaveAttribute('data-at', /^[01]$/);
  // put away again in the middle: the programme waits
  await hide(page, true);
  const seen = await page.locator('.show').getAttribute('data-at');
  await page.waitForTimeout(2500);
  expect(Number(await page.locator('.show').getAttribute('data-at'))).toBeLessThanOrEqual(Number(seen) + 1);
  await hide(page, false);
});

test('someone arriving after midnight is offered their sky, not thrown into it', async ({ page }) => {
  const server = await serve(page, at(-200));
  server.fill(3);
  server.setTime(at(3600));
  await hasOrder(page, 3);
  await ready(page, `/firework/?lang=en&now=${at(3600)}`);
  await page.waitForTimeout(1200);
  await expect(page.locator('.show')).toBeHidden();
  expect(server.calls).toEqual([]);
  await page.getByRole('button', { name: words.en.watch }).click();
  await expect(page.locator('.show-count')).toHaveText(words.en.count);
});

/** The finale of a full sky, on a phone slowed four times. */
test('the finale stays smooth at 4x CPU throttle', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const errors = collectErrors(page);
  const server = await serve(page, at(-200));
  server.fill(60);
  server.setTime(at(60));
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await ready(page, `/firework/?lang=en&now=${at(60)}&watch=360&skip=67`);
  await expect(page.locator('.show')).toHaveAttribute('data-at', /\d+/, { timeout: 15_000 });
  await page.waitForTimeout(2000);
  const frames = await page.evaluate(
    () =>
      new Promise<number[]>((resolve) => {
        const gaps: number[] = [];
        let last = performance.now();
        const end = last + 5000;
        const tick = (now: number) => {
          gaps.push(now - last);
          last = now;
          if (now < end) requestAnimationFrame(tick);
          else resolve(gaps.slice(1));
        };
        requestAnimationFrame(tick);
      }),
  );
  frames.sort((a, b) => a - b);
  const mean = frames.reduce((a, b) => a + b, 0) / frames.length;
  console.log(
    `finale of 60: mean ${mean.toFixed(1)} ms, median ${frames[frames.length >> 1]!.toFixed(1)}, p95 ${frames[Math.floor(frames.length * 0.95)]!.toFixed(1)}, worst ${frames.at(-1)!.toFixed(1)}`,
  );
  expect(mean).toBeLessThan(50);
  expect(errors).toEqual([]);
  await context.close();
});
