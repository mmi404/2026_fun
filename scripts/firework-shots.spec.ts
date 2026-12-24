import { type Page, test } from '@playwright/test';
import { MESSAGES, SHELLS } from '../games/firework/src/server/rules';
import { serve } from '../games/firework/e2e/server';

const out = process.env.SHOTS ?? 'shots';
test.use({ timezoneId: 'Asia/Dhaka', deviceScaleFactor: 2 });
test.describe.configure({ mode: 'parallel' });

const DAY = '2026-12-25T08:00:00Z';
const AFTER = '2026-12-31T18:30:00Z';
const SIZES = { tall: { width: 360, height: 740 }, small: { width: 320, height: 568 } };

const shot = async (page: Page, name: string) => {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${out}/${name}.png` });
};

/** A phone that has already ordered. */
const ordered = (page: Page, number: number | null = 2481, shell: string = SHELLS[1], message: string = MESSAGES[0]) =>
  page.addInitScript(
    (order) => localStorage.setItem('fun2026.firework.order', JSON.stringify(order)),
    { shell, message, zone: 360, number },
  );

for (const lang of ['en', 'bn'] as const) {
  for (const [size, viewport] of Object.entries(SIZES)) {
    test(`order ${lang} ${size}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await serve(page, DAY);
      await page.goto(`/firework/?lang=${lang}&plate=2&now=${DAY}`);
      await page.waitForTimeout(300);
      await shot(page, `${lang}-${size}-1-book`);
      await page.locator('.order').click();
      await shot(page, `${lang}-${size}-2-slip`);
      await page.locator('.choices input').nth(0).check();
      await shot(page, `${lang}-${size}-3-slip-chosen`);
      await page.locator('.slip-send').click();
      await page.waitForTimeout(700);
      await shot(page, `${lang}-${size}-4-yours`);
      await page.locator('.theme').click();
      await page.waitForTimeout(3200);
      await shot(page, `${lang}-${size}-5-yours-night`);
    });

    test(`states ${lang} ${size}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(`/firework/?lang=${lang}&plate=2&now=2026-12-31T17:58:30Z`);
      await page.locator('.order').click();
      await shot(page, `${lang}-${size}-6-slip-rolled`);
      await ordered(page, null);
      await page.goto(`/firework/?lang=${lang}&now=${DAY}`);
      await page.waitForTimeout(300);
      await shot(page, `${lang}-${size}-7-unnumbered`);
      await ordered(page);
      await page.goto(`/firework/?lang=${lang}&now=2027-01-02T08:00:00Z`);
      await page.waitForTimeout(300);
      await shot(page, `${lang}-${size}-8-after`);
    });

    test(`lost and replay ${lang} ${size}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await ordered(page, null);
      await page.goto(`/firework/?lang=${lang}&now=2027-01-02T08:00:00Z&watch=360`);
      await page.waitForTimeout(8500);
      await shot(page, `${lang}-${size}-9-lost-sky`);
      await serve(page, '2027-01-02T08:00:00Z');
      await page.goto(`/firework/?lang=${lang}&now=2027-01-02T08:00:00Z&watch=840&skip=2`);
      await page.waitForTimeout(3000);
      await shot(page, `${lang}-${size}-10-catalogue-sky`);
    });

    for (const n of [1, 3, 60]) {
      test(`sky of ${n} ${lang} ${size}`, async ({ page }) => {
        await page.setViewportSize(viewport);
        const server = await serve(page, DAY);
        server.fill(n);
        server.setTime(AFTER);
        // the last of them is this phone's own
        const i = n - 1;
        await ordered(page, n, SHELLS[(i * 3 + 1) % 8], MESSAGES[(i * 5 + 2) % 12]);
        const open = async (skip: number, wait: number, name: string) => {
          await page.goto(`/firework/?lang=${lang}&now=${AFTER}&watch=360&skip=${skip}`);
          await page.waitForTimeout(wait);
          await shot(page, `${lang}-${size}-sky${n}-${name}`);
        };
        if (n === 1) {
          await open(0, 3600, 'a');
          await open(6, 4000, 'b-end');
        } else if (n === 3) {
          await open(0, 3000, 'a-first');
          await open(10, 3000, 'b-own');
          await open(17, 4500, 'c-together');
          await open(25, 3000, 'd-end');
        } else {
          await open(4, 3500, 'a-opening');
          await open(22, 3200, 'b-own');
          await open(50, 4000, 'c-build');
          await open(72, 4000, 'd-finale');
          await open(90, 3000, 'e-end');
        }
      });
    }
  }
}
