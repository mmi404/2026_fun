import { expect, test } from '@playwright/test';
import { midnights } from '../src/midnight/midnight';
import { collectErrors, credit, noSideways, ready } from './helpers';

test.use({ timezoneId: 'Asia/Dhaka' });
test.describe.configure({ mode: 'parallel' });

const sizes = [
  { width: 360, height: 740 },
  { width: 320, height: 568 },
];

const moments = {
  before: '2026-12-30T12:00:00Z',
  dhaka: '2026-12-31T18:00:00Z',
  marquesas: '2027-01-01T09:30:00Z',
  after: '2027-01-02T12:00:00Z',
};

const words = {
  en: {
    before: 'First midnight: Kiritimati (UTC+14)',
    dhaka: 'Midnight in Dhaka · Thimphu (UTC+6)',
    marquesas: 'Midnight in Marquesas Islands (UTC−9:30)',
    after: 'Midnight has gone all the way round.',
  },
  bn: {
    before: 'প্রথম মাঝরাত: কিরিতিমাতি (ইউটিসি+১৪)',
    dhaka: 'এখন মাঝরাত: ঢাকা · থিম্পু (ইউটিসি+৬)',
    marquesas: 'এখন মাঝরাত: মার্কেসাস দ্বীপপুঞ্জ (ইউটিসি−৯:৩০)',
    after: 'মাঝরাত পুরো পৃথিবী ঘুরে এসেছে।',
  },
} as const;

for (const lang of ['en', 'bn'] as const) {
  test(`${lang}: the world line follows the clock and fits`, async ({ page }) => {
    const errors = collectErrors(page);
    for (const size of sizes) {
      await page.setViewportSize(size);
      for (const [name, at] of Object.entries(moments)) {
        await ready(page, `/firework/?lang=${lang}&now=${at}`);
        await expect(page.locator('.world .head')).toHaveText(words[lang][name as keyof typeof moments]);
        await noSideways(page);
        await credit(page);
        await expect(page.locator('.tally')).toBeInViewport({ ratio: 1 });
        expect((await page.locator('.picture').boundingBox())!.height).toBeGreaterThan(150);
        // each line of the world line stays one line
        for (const line of await page.locator('.world p').all())
          expect((await line.boundingBox())!.height).toBeLessThan(27);
      }
    }
    expect(errors).toEqual([]);
  });
}

for (const lang of ['en', 'bn'] as const) {
  test(`${lang}: every zone's lines fit a small phone`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    // each midnight in turn, from the zone list itself
    for (const { at } of midnights()) {
      await ready(page, `/firework/?lang=${lang}&now=${new Date(at + 1000).toISOString()}`);
      const tall = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('.world p')]
          .filter((p) => p.getBoundingClientRect().height >= 27 || p.scrollWidth > p.clientWidth)
          .map((p) => p.textContent),
      );
      expect(tall).toEqual([]);
      await noSideways(page);
    }
  });
}

test('counts down, then midnight reaches Dhaka', async ({ page }) => {
  await ready(page, '/firework/?lang=en&now=2026-12-31T17:59:58Z');
  await expect(page.locator('.next-up')).toHaveText(/Next, Dhaka in 00:00:0\d/);
  await expect(page.locator('.world .head')).toContainText('Dhaka', { timeout: 8000 });
  await expect(page.locator('.mine')).toHaveText('You are in 2027');
});

test('a wrong phone clock is put right by the server', async ({ page }) => {
  // the phone believes it is next March
  await page.clock.setFixedTime(new Date('2027-03-01T00:00:00Z'));
  await ready(page, '/firework/?lang=en');
  const real = Date.now() < Date.parse('2026-12-31T10:00:00Z');
  test.skip(!real, 'only meaningful before the first midnight');
  await expect(page.locator('.world .head')).toHaveText('First midnight: Kiritimati (UTC+14)');
});
