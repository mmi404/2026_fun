import { expect, type Page, test } from '@playwright/test';
import { collectErrors, noSideways, ready } from './helpers';
import { serve } from './server';

test.use({ timezoneId: 'Asia/Dhaka' });
test.describe.configure({ mode: 'parallel' });

const sizes = [
  { width: 360, height: 740 },
  { width: 320, height: 568 },
];

/** A week before, at two in the afternoon in Dhaka. */
const DAY = '2026-12-25T08:00:00Z';

const words = {
  en: {
    order: 'Order this shell',
    message: 'Finally sleeping early.',
    place: 'Place the order',
    number: 'No. 1',
    when: /Opens at Dhaka’s midnight, in 6d 09:5/,
    plate: /Willow · Dhaka’s midnight, in 6d/,
    next: 'At midnight this page becomes sky, and yours goes up with the others.',
    lost: 'No number: the desk did not answer. It still opens, in your own sky.',
    closed: 'The order book is closed',
    rolled: /Too late for Dhaka\. It will open at Kathmandu’s midnight/,
  },
  bn: {
    order: 'এই বাজি অর্ডার করুন',
    message: 'এবার আগে ঘুমাবই, পাক্কা।',
    place: 'অর্ডার দিন',
    number: 'নং ১',
    when: /ফুটবে ঢাকা সময় রাত ১২টায়, ৬ দিন ০৯:৫/,
    plate: /বটের ঝুরি · ঢাকা সময় রাত ১২টা, ৬ দিন/,
    next: 'মাঝরাতে এই পাতা আকাশ হবে, সবার সঙ্গে আপনার বাজিও উঠবে।',
    lost: 'দপ্তর সাড়া দেয়নি, তাই নম্বর নেই। তবু ফুটবে, আপনার নিজের আকাশে।',
    closed: 'অর্ডারের খাতা বন্ধ',
    rolled: /ঢাকা: দেরি হয়ে গেছে। ফুটবে কাঠমান্ডু সময় রাত ১২টায়/,
  },
} as const;

async function slip(page: Page, lang: 'en' | 'bn') {
  await page.getByRole('button', { name: words[lang].order }).click();
  await expect(page.locator('.slip')).toBeVisible();
}

for (const lang of ['en', 'bn'] as const) {
  const w = words[lang];

  test(`${lang}: order a shell, get a numbered plate, keep it`, async ({ page }) => {
    const errors = collectErrors(page);
    const server = await serve(page, DAY);
    await ready(page, `/firework/?lang=${lang}&plate=2&now=${DAY}`);
    await slip(page, lang);
    await expect(page.locator('.slip-when')).toHaveText(w.when);
    await expect(page.locator('.slip-send')).toBeDisabled();
    for (const size of sizes) {
      await page.setViewportSize(size);
      await noSideways(page);
      await expect(page.locator('.slip-send')).toBeInViewport({ ratio: 1 });
      expect((await page.locator('.choices').boundingBox())!.height).toBeGreaterThan(100);
      // every message is one line, even on the small phone
      for (const label of await page.locator('.choices label').all())
        expect((await label.boundingBox())!.height).toBeLessThan(36);
    }
    await page.getByRole('radio', { name: w.message }).check();
    await expect(page.locator('.slip-chosen')).toHaveText(w.message);
    await page.getByRole('button', { name: w.place }).click();
    await expect(page.locator('.plate .number')).toHaveText(w.number);
    await expect(page.locator('.name')).toHaveText(w.message);
    await expect(page.locator('.desc')).toHaveText(w.plate);
    await expect(page.locator('.what')).toHaveText(w.next);
    for (const size of sizes) {
      await page.setViewportSize(size);
      await noSideways(page);
      await expect(page.locator('.what')).toBeInViewport({ ratio: 1 });
      await expect(page.locator('.tally')).toBeInViewport({ ratio: 1 });
      expect((await page.locator('.picture').boundingBox())!.height).toBeGreaterThan(150);
    }
    await page.reload();
    await expect(page.locator('.plate .number')).toHaveText(w.number);
    await page.locator('.ticket').click();
    await expect(page.locator('.order')).toBeHidden();
    expect(server.calls).toEqual(['POST order']);
    expect(errors).toEqual([]);
  });

  test(`${lang}: with no server the shell is kept, unnumbered`, async ({ page }) => {
    await ready(page, `/firework/?lang=${lang}&plate=2&now=${DAY}`);
    await slip(page, lang);
    await page.getByRole('radio', { name: w.message }).check();
    await page.getByRole('button', { name: w.place }).click();
    await expect(page.locator('.what')).toHaveText(w.lost, { timeout: 10_000 });
    await expect(page.locator('.plate .number')).toContainText('—');
    // the next visit, with the desk back, gets the number
    const server = await serve(page, DAY);
    await page.reload();
    await expect(page.locator('.plate .number')).toHaveText(w.number, { timeout: 8000 });
    expect(server.calls).toEqual(['POST order']);
  });

  test(`${lang}: too close to midnight it rolls on, and after the last the book is shut`, async ({ page }) => {
    await serve(page, '2026-12-31T17:58:30Z');
    await ready(page, `/firework/?lang=${lang}&now=2026-12-31T17:58:30Z`);
    await slip(page, lang);
    await expect(page.locator('.slip-when')).toHaveText(w.rolled);
    await ready(page, `/firework/?lang=${lang}&now=2027-01-02T08:00:00Z`);
    for (const size of sizes) {
      await page.setViewportSize(size);
      await expect(page.locator('.order')).toHaveText(w.closed);
      await expect(page.locator('.order')).toBeDisabled();
      await noSideways(page);
      await expect(page.locator('.watch')).toBeInViewport({ ratio: 1 });
    }
  });
}

test('a phone clock hours wrong is put right before the slip says when', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-25T02:00:00Z'));
  await page.route('**/firework/**', (route) =>
    route.request().method() === 'HEAD'
      ? route.fulfill({ headers: { date: new Date(DAY).toUTCString() } })
      : route.fallback(),
  );
  await ready(page, '/firework/?lang=en');
  await slip(page, 'en');
  await expect(page.locator('.slip-when')).toHaveText(/in 6d (10:00:00|09:59:5)/);
});
