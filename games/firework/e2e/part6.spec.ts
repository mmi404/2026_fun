import { readFile } from 'node:fs/promises';
import { expect, type Page, test } from '@playwright/test';
import { collectErrors, noSideways, ready } from './helpers';
import { serve } from './server';

test.use({ timezoneId: 'Asia/Dhaka' });
test.describe.configure({ mode: 'parallel' });

const BEFORE = '2026-12-30T08:00:00Z';
const AFTER = '2026-12-31T18:30:00Z';
const OVER = '2027-01-02T08:00:00Z';
const sizes = [
  { width: 320, height: 568 },
  { width: 360, height: 740 },
];

const words = {
  en: {
    calendar: 'Add to calendar',
    google: 'Google Calendar',
    plate: 'Send this plate',
    sky: 'Send your sky',
    send: 'Send',
    save: 'Save picture',
    close: 'Close',
    event: 'Firework at Dhaka’s midnight',
    before: /ordered for Dhaka’s midnight\. Order your own shell: http\S+\/firework\/$/,
    after: /went up at Dhaka’s midnight\. Order your own shell: http/,
    over: /Watch the skies again: http/,
    watchAll: 'Watch the skies again',
    allPast: /The book is closed, the skies are still here/,
    busy: /Unnumbered: it opens in your own sky/,
    order: 'Order this shell',
    message: 'Finally sleeping early.',
    place: 'Place the order',
    note: /Rehearsal: nothing is sent/,
    sample: /from the catalogue, not from anyone’s order/,
  },
  bn: {
    calendar: 'ক্যালেন্ডারে রাখুন',
    google: 'গুগল ক্যালেন্ডার',
    plate: 'পাতাটি পাঠান',
    sky: 'আপনার আকাশ পাঠান',
    send: 'পাঠান',
    save: 'ছবি রেখে দিন',
    close: 'বন্ধ করুন',
    event: 'আতশবাজি: ঢাকা সময় রাত ১২টা',
    before: /আমার বাজি ফুটবে। আপনার বাজিটিও অর্ডার করুন: http\S+\/firework\/$/,
    after: /আমার বাজি ফুটেছে। আপনার বাজিটিও অর্ডার করুন: http/,
    over: /আকাশগুলো আবার দেখুন: http/,
    watchAll: 'আকাশগুলো আবার দেখুন',
    allPast: /খাতা বন্ধ, তবে আকাশগুলো রয়ে গেছে/,
    busy: /ফুটবে আপনার নিজের আকাশে/,
    order: 'এই বাজি অর্ডার করুন',
    message: 'এবার আগে ঘুমাবই, পাক্কা।',
    place: 'অর্ডার দিন',
    note: /মহড়া: কিছুই পাঠানো হয় না/,
    sample: /এই বাজিগুলো ক্যাটালগের/,
  },
} as const;

const KEPT = { shell: 'willow', message: 'sleep', zone: 360, number: 3 };
const hasOrder = (page: Page) =>
  page.addInitScript((value) => localStorage.setItem('fun2026.firework.order', value), JSON.stringify(KEPT));

/** A phone whose share sheet takes files, and notes whether it was called inside a tap. */
const canSend = (page: Page) =>
  page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'canShare', { configurable: true, value: () => true });
    Object.defineProperty(Navigator.prototype, 'share', {
      configurable: true,
      value: async (data: ShareData) => {
        const file = data.files![0]!;
        Object.assign(window, { sent: { tap: navigator.userActivation.isActive, text: data.text, type: file.type, size: file.size } });
      },
    });
  });
const sent = (page: Page) =>
  page.evaluate(() => (window as unknown as { sent: { tap: boolean; text: string; type: string; size: number } }).sent);

const picture = (page: Page) => page.locator('.sheet img');
const drawn = async (page: Page) => {
  await expect(picture(page)).toBeVisible();
  await expect.poll(() => picture(page).evaluate((i: HTMLImageElement) => [i.naturalWidth, i.naturalHeight])).toEqual([1080, 1920]);
};

for (const lang of ['en', 'bn'] as const) {
  const w = words[lang];

  test(`${lang}: the reminder is made on the phone, and Google is only asked when tapped`, async ({ page }) => {
    const errors = collectErrors(page);
    const outside: string[] = [];
    page.on('request', (r) => /google/.test(r.url()) && outside.push(r.url()));
    await serve(page, BEFORE);
    await hasOrder(page);
    await ready(page, `/firework/?lang=${lang}&now=${BEFORE}`);
    for (const size of sizes) {
      await page.setViewportSize(size);
      await noSideways(page);
      for (const name of [w.calendar, w.plate]) await expect(page.getByRole('button', { name })).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('link', { name: w.google })).toBeInViewport({ ratio: 1 });
      expect((await page.locator('.picture').boundingBox())!.height).toBeGreaterThan(150);
    }
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: w.calendar }).click()]);
    expect(download.suggestedFilename()).toBe('firework-2027.ics');
    const file = (await readFile(await download.path(), 'utf8')).replace(/\r\n /g, '');
    expect(file).toContain('DTSTART:20261231T180000Z\r\n');
    expect(file).toContain(`SUMMARY:${w.event}\r\n`);
    expect(file).toContain('TRIGGER:-PT5M');
    // no address is set in this build, so there is no link back
    expect(file).not.toContain('URL:');
    const href = new URL((await page.locator('.gcal').getAttribute('href'))!);
    expect(href.searchParams.get('dates')).toBe('20261231T180000Z/20261231T181500Z');
    expect(href.searchParams.get('text')).toBe(w.event);
    await expect(page.locator('.gcal')).toHaveAttribute('rel', 'noopener noreferrer');
    expect(outside).toEqual([]);
    expect(errors).toEqual([]);
  });

  test(`${lang}: the plate is shown, then sent inside the tap or saved`, async ({ page }) => {
    const errors = collectErrors(page);
    const server = await serve(page, BEFORE);
    const scripts: string[] = [];
    page.on('request', (r) => /\/assets\/(card|sheet)-/.test(r.url()) && scripts.push(r.url()));
    await canSend(page);
    await hasOrder(page);
    await ready(page, `/firework/?lang=${lang}&now=${BEFORE}`);
    expect(scripts).toEqual([]);
    await page.getByRole('button', { name: w.plate }).click();
    await drawn(page);
    expect(scripts.length).toBeGreaterThan(0);
    for (const size of sizes) {
      await page.setViewportSize(size);
      await noSideways(page);
      for (const name of [w.send, w.close]) await expect(page.getByRole('button', { name, exact: true })).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('link', { name: w.save })).toBeInViewport({ ratio: 1 });
    }
    await page.locator('.sheet-send').click();
    const got = await sent(page);
    expect(got).toMatchObject({ tap: true, type: 'image/jpeg' });
    expect(got.text).toMatch(w.before);
    expect(got.size).toBeGreaterThan(40_000);
    expect(got.size).toBeLessThan(1_000_000);
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: w.save }).click()]);
    expect(download.suggestedFilename()).toBe('firework-2027.jpg');
    await page.keyboard.press('Escape');
    await expect(page.locator('.sheet')).toBeHidden();
    // nothing is asked of the server for a plate
    expect(server.calls).toEqual([]);
    expect(errors).toEqual([]);
  });

  test(`${lang}: after midnight the sky is sent, with one request for its true total`, async ({ page }) => {
    const errors = collectErrors(page);
    const server = await serve(page, BEFORE);
    server.fill(2);
    server.setTime(AFTER);
    await canSend(page);
    await hasOrder(page);
    await ready(page, `/firework/?lang=${lang}&now=${AFTER}`);
    await expect(page.getByRole('link', { name: w.google })).toBeHidden();
    await page.getByRole('button', { name: w.sky }).click();
    await drawn(page);
    await page.locator('.sheet-send').click();
    expect((await sent(page)).text).toMatch(w.after);
    await page.locator('.sheet-close').click();
    expect(server.calls).toEqual(['GET sky/360']);
    expect(errors).toEqual([]);
  });

  test(`${lang}: when every midnight has passed there is still a sky to open`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await serve(page, OVER);
    await ready(page, `/firework/?lang=${lang}&now=${OVER}`);
    for (const size of sizes) {
      await page.setViewportSize(size);
      await noSideways(page);
      await expect(page.locator('.order')).toBeHidden();
      await expect(page.locator('.what')).toHaveText(w.allPast);
      await expect(page.getByRole('button', { name: w.watchAll })).toBeInViewport({ ratio: 1 });
      expect((await page.locator('.picture').boundingBox())!.height).toBeGreaterThan(150);
    }
    await page.getByRole('button', { name: w.watchAll }).click();
    await expect(page.locator('.another option')).toHaveCount(37);
    await expect(page.locator('.show-share')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test(`${lang}: with a shell of your own, the last word invites others to watch`, async ({ page }) => {
    await serve(page, OVER);
    await canSend(page);
    await hasOrder(page);
    await ready(page, `/firework/?lang=${lang}&now=${OVER}&watch=360&skip=200`);
    // the end of your own sky offers to send it
    for (const size of sizes) {
      await page.setViewportSize(size);
      await expect(page.locator('.show-share')).toBeInViewport({ ratio: 1 });
      await expect(page.locator('.another')).toBeInViewport({ ratio: 1 });
    }
    await page.locator('.show-share').click();
    await drawn(page);
    await page.locator('.sheet-send').click();
    expect((await sent(page)).text).toMatch(w.over);
    // Escape shuts the picture and leaves the sky
    await page.keyboard.press('Escape');
    await expect(page.locator('.sheet')).toBeHidden();
    await expect(page.locator('.show')).toBeVisible();
  });

  test(`${lang}: a full order desk says so politely, and is not asked twice`, async ({ page }) => {
    const server = await serve(page, BEFORE, { minute: 0, day: 0 });
    await ready(page, `/firework/?lang=${lang}&now=${BEFORE}`);
    await page.getByRole('button', { name: w.order }).click();
    await page.getByRole('radio', { name: w.message }).check();
    await page.getByRole('button', { name: w.place }).click();
    await expect(page.locator('.what')).toHaveText(w.busy);
    await expect(page.locator('.plate .number')).toContainText('—');
    expect(server.calls).toEqual(['POST order']);
  });

  test(`${lang}: a rehearsal plays a whole midnight on the phone and touches nothing real`, async ({ page }) => {
    const errors = collectErrors(page);
    const server = await serve(page, BEFORE);
    await hasOrder(page);
    await page.clock.install();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await ready(page, `/firework/?lang=${lang}#rehearsal`);
    await expect(page.locator('.mark')).toHaveText('Rehearsal / মহড়া');
    // the real order is not shown: the rehearsal starts from a clean phone
    await page.getByRole('button', { name: w.order }).click();
    await page.getByRole('radio', { name: w.message }).check();
    await page.getByRole('button', { name: w.place }).click();
    await expect(page.locator('.what')).toHaveText(w.note);
    await expect(page.locator('.desc')).toContainText(lang === 'en' ? '00:0' : '০০:০');
    await expect(page.getByRole('button', { name: w.calendar })).toBeVisible();
    for (const size of sizes) {
      await page.setViewportSize(size);
      await noSideways(page);
      await expect(page.getByRole('button', { name: w.plate })).toBeInViewport({ ratio: 1 });
    }
    await page.clock.fastForward(58_000);
    await page.clock.runFor(4000);
    await expect(page.locator('.show-count')).toHaveText(w.sample);
    await expect(page.locator('.mark')).toBeVisible();
    expect(server.calls).toEqual([]);
    expect(await page.evaluate(() => Object.entries(localStorage).filter(([k]) => k.includes('firework')))).toEqual([
      ['fun2026.firework.order', JSON.stringify(KEPT)],
    ]);
    // taking the word off the address brings the real page back
    await page.evaluate(() => (location.hash = ''));
    await expect(page.locator('.mark')).toBeHidden();
    await expect(page.locator('.show')).toBeHidden();
    expect(errors).toEqual([]);
  });
}
